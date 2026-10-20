using System;
using System.IO;
using System.Threading;
using System.Threading.Tasks;
using PaperlessAcl.Abstractions;
using PaperlessAcl.Ocr.Interfaces;
using PaperlessAcl.Ocr.Models.Contract;
using PaperlessAcl.Ocr.Models.Legacy;

namespace PaperlessAcl.Ocr.Adapters;

public class OcrAclAdapter : IOcrAclAdapter
{
    private readonly IOcrServiceClient _ocrServiceClient;
    private readonly IJobStore _jobStore;
    private readonly int _maxRetries;
    private readonly TimeSpan _timeout;

    public OcrAclAdapter(
        IOcrServiceClient ocrServiceClient,
        IJobStore jobStore,
        int maxRetries = 2,
        TimeSpan? timeout = null)
    {
        _ocrServiceClient = ocrServiceClient ?? throw new ArgumentNullException(nameof(ocrServiceClient));
        _jobStore = jobStore ?? throw new ArgumentNullException(nameof(jobStore));
        _maxRetries = maxRetries;
        _timeout = timeout ?? TimeSpan.FromSeconds(5);
    }

    public async Task<AclResult<LegacyDocumentResult>> ProcessDocumentAsync(
        LegacyConsumableDocument legacyDoc,
        LegacyOcrConfig config,
        CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(legacyDoc);
        ArgumentNullException.ThrowIfNull(config);

        var jobId = Guid.NewGuid();
        var correlationId = Guid.NewGuid();
        var traceparent = $"00-{correlationId:N}-0000000000000001-01";

        // Registrar en almacén de idempotencia
        await _jobStore.TryRegisterJobAsync(jobId, correlationId, ct);

        // 1. Mapeo y normalización de opciones legadas al contrato versionado
        var normalizedMode = (config.Mode.ToLowerInvariant()) switch
        {
            "skip" => "auto",
            "skip_noarchive" => "auto",
            _ => config.Mode
        };

        var optionsSnapshot = new OcrOptionsSnapshot(
            Language: string.IsNullOrWhiteSpace(config.Language) ? "eng" : config.Language,
            Mode: normalizedMode,
            OutputType: config.OutputType ?? "pdfa",
            ProduceArchive: config.ProduceArchive,
            RemoteOcr: config.AllowRemoteOcr,
            Dpi: config.Dpi > 0 ? config.Dpi : 300
        );

        var trigger = legacyDoc.DocumentId.HasValue ? "REPROCESS" : "CONSUME";
        var objectKey = $"jobs/{jobId}/input/{Path.GetFileName(legacyDoc.SourcePath)}";

        var payload = new DocumentReceivedPayload(
            Trigger: trigger,
            ObjectKey: objectKey,
            MimeType: legacyDoc.MimeType,
            Checksum: legacyDoc.Checksum,
            SizeBytes: legacyDoc.SizeBytes,
            Options: optionsSnapshot,
            DeadlineSeconds: (int)_timeout.TotalSeconds
        );

        var requestEvent = new EventEnvelope<DocumentReceivedPayload>(
            EventId: Guid.NewGuid(),
            EventType: "ocr.document-received",
            SchemaVersion: "1.0",
            JobId: jobId,
            CorrelationId: correlationId,
            Traceparent: traceparent,
            OccurredAt: DateTimeOffset.UtcNow,
            Payload: payload
        );

        // 2. Ejecución con política de reintentos y control de timeout
        int attempt = 0;
        while (attempt <= _maxRetries)
        {
            attempt++;
            try
            {
                using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
                cts.CancelAfter(_timeout);

                await _jobStore.UpdateJobStatusAsync(jobId, JobStatus.Running, ct: ct);
                var completedEvent = await _ocrServiceClient.ProcessOcrJobAsync(requestEvent, cts.Token);

                // 3. Procesar y adaptar el resultado
                return await HandleOcrCompletedEventAsync(completedEvent, legacyDoc.DocumentId, ct);
            }
            catch (OperationCanceledException) when (!ct.IsCancellationRequested)
            {
                if (attempt > _maxRetries)
                {
                    await _jobStore.UpdateJobStatusAsync(jobId, JobStatus.TimedOut, "TIMEOUT_EXCEEDED", ct);
                    return AclResult<LegacyDocumentResult>.Failure(
                        errorCode: "TIMEOUT",
                        errorMessage: $"El microservicio OCR no respondió dentro del límite de {_timeout.TotalSeconds}s tras {attempt} intentos.",
                        isRetryable: true,
                        attempts: attempt
                    );
                }
            }
            catch (Exception ex)
            {
                if (attempt > _maxRetries)
                {
                    await _jobStore.UpdateJobStatusAsync(jobId, JobStatus.Failed, ex.Message, ct);
                    return AclResult<LegacyDocumentResult>.Failure(
                        errorCode: "SERVICE_UNAVAILABLE",
                        errorMessage: $"Fallo en la comunicación con el microservicio OCR: {ex.Message}",
                        isRetryable: true,
                        attempts: attempt
                    );
                }
            }
        }

        return AclResult<LegacyDocumentResult>.Failure("NO_RESPONSE", "No fue posible obtener respuesta del OCR.", attempts: attempt);
    }

    public async Task<AclResult<LegacyDocumentResult>> HandleOcrCompletedEventAsync(
        EventEnvelope<OcrCompletedPayload> completedEvent,
        int? documentId = null,
        CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(completedEvent);
        var jobId = completedEvent.JobId;

        // Guarda de Idempotencia: Verificar si ya fue procesado
        var isAlreadyProcessed = await _jobStore.IsJobAlreadyProcessedAsync(jobId, ct);
        if (isAlreadyProcessed)
        {
            return AclResult<LegacyDocumentResult>.Failure(
                errorCode: "DUPLICATE_EVENT",
                errorMessage: $"El evento OcrCompleted para el JobId '{jobId}' ya fue aplicado previamente. Se descarta duplicado sin corromper estado.",
                isRetryable: false
            );
        }

        var payload = completedEvent.Payload;
        if (payload.Outcome != "SUCCESS")
        {
            await _jobStore.UpdateJobStatusAsync(jobId, JobStatus.Failed, payload.FailureReason, ct);
            return AclResult<LegacyDocumentResult>.Failure(
                errorCode: payload.Outcome,
                errorMessage: payload.FailureReason ?? "Error durante el procesamiento OCR en el microservicio.",
                isRetryable: payload.Retryable
            );
        }

        // Mapear al modelo legado esperado por Paperless-ngx
        var archiveFilename = !string.IsNullOrWhiteSpace(payload.ArchiveObjectKey)
            ? $"archive_{jobId}.pdf"
            : null;

        var legacyResult = new LegacyDocumentResult(
            DocumentId: documentId,
            ExtractedText: payload.ExtractedText ?? string.Empty,
            ArchiveFilename: archiveFilename,
            ArchiveChecksum: payload.ArchiveChecksum,
            PageCount: payload.PageCount,
            IsSuccess: true,
            ErrorMessage: null,
            TaskStatus: "SUCCESS"
        );

        await _jobStore.UpdateJobStatusAsync(jobId, JobStatus.Completed, ct: ct);
        return AclResult<LegacyDocumentResult>.Success(legacyResult);
    }
}
