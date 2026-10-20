using System;
using System.Collections.Concurrent;
using System.Security.Cryptography;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using PaperlessAcl.Abstractions;
using PaperlessAcl.Ocr.Interfaces;
using PaperlessAcl.Ocr.Models.Contract;

namespace PaperlessAcl.Ocr.Mock;

public enum MockBehaviorMode
{
    Success,
    SimulateDelay,
    SimulateServiceUnavailable,
    CustomOutcome
}

/// <summary>
/// Simula el microservicio OCR contenerizado (C# / ASP.NET Core) para validar la integración de la ACL sin ejecutar Tesseract real.
/// </summary>
public class MockOcrService : IOcrServiceClient
{
    public MockBehaviorMode Mode { get; set; } = MockBehaviorMode.Success;
    public TimeSpan DelayDuration { get; set; } = TimeSpan.FromSeconds(2);
    public string CustomOutcome { get; set; } = "SUCCESS";
    public string? CustomFailureReason { get; set; }

    public ConcurrentBag<EventEnvelope<DocumentReceivedPayload>> ReceivedEvents { get; } = new();

    public async Task<EventEnvelope<OcrCompletedPayload>> ProcessOcrJobAsync(
        EventEnvelope<DocumentReceivedPayload> requestEvent,
        CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(requestEvent);
        ReceivedEvents.Add(requestEvent);

        if (Mode == MockBehaviorMode.SimulateServiceUnavailable)
        {
            throw new InvalidOperationException("503 Service Unavailable: El daemon de OCRmyPDF/Tesseract no responde.");
        }

        if (Mode == MockBehaviorMode.SimulateDelay)
        {
            await Task.Delay(DelayDuration, ct);
        }

        var jobId = requestEvent.JobId;
        var correlationId = requestEvent.CorrelationId;
        var payload = requestEvent.Payload;

        if (Mode == MockBehaviorMode.CustomOutcome && CustomOutcome != "SUCCESS")
        {
            var failedPayload = new OcrCompletedPayload(
                Outcome: CustomOutcome,
                ExtractedText: null,
                ArchiveObjectKey: null,
                ArchiveChecksum: null,
                PageCount: 0,
                ProcessingDurationSeconds: 0.1,
                EngineUsed: payload.Options.RemoteOcr ? "azure" : "tesseract",
                FailureReason: CustomFailureReason ?? "Procesamiento rechazado por formato inválido.",
                Retryable: false
            );

            return CreateCompletedEnvelope(jobId, correlationId, failedPayload);
        }

        // Modo Éxito Normal: Genera texto simulado creíble y checksum de salida
        var simulatedText = $"[OCR EXTRACTED TEXT]\nDocument: {payload.ObjectKey}\nLanguage: {payload.Options.Language}\nEngine: {(payload.Options.RemoteOcr ? "azure" : "tesseract")}\nStatus: Successfully extracted text with 100% confidence.\nTotal Pages: 2";
        var simulatedArchiveKey = $"jobs/{jobId}/output/archive.pdf";
        var archiveChecksum = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(simulatedText))).ToLowerInvariant();

        var successPayload = new OcrCompletedPayload(
            Outcome: "SUCCESS",
            ExtractedText: simulatedText,
            ArchiveObjectKey: payload.Options.ProduceArchive ? simulatedArchiveKey : null,
            ArchiveChecksum: payload.Options.ProduceArchive ? archiveChecksum : null,
            PageCount: 2,
            ProcessingDurationSeconds: 0.35,
            EngineUsed: payload.Options.RemoteOcr ? "azure" : "tesseract",
            FailureReason: null,
            Retryable: false
        );

        return CreateCompletedEnvelope(jobId, correlationId, successPayload);
    }

    private static EventEnvelope<OcrCompletedPayload> CreateCompletedEnvelope(
        Guid jobId,
        Guid correlationId,
        OcrCompletedPayload payload)
    {
        return new EventEnvelope<OcrCompletedPayload>(
            EventId: Guid.NewGuid(),
            EventType: "ocr.completed",
            SchemaVersion: "1.0",
            JobId: jobId,
            CorrelationId: correlationId,
            Traceparent: $"00-{correlationId:N}-0000000000000002-01",
            OccurredAt: DateTimeOffset.UtcNow,
            Payload: payload
        );
    }
}
