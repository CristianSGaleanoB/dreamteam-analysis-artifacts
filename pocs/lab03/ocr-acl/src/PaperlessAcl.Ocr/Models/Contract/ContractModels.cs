namespace PaperlessAcl.Ocr.Models.Contract;

/// <summary>
/// Snapshot de opciones normalizadas enviadas en el evento DocumentReceived.
/// </summary>
public record OcrOptionsSnapshot(
    string Language,
    string Mode,
    string OutputType,
    bool ProduceArchive,
    bool RemoteOcr,
    int Dpi
);

/// <summary>
/// Payload del evento ocr.document-received.v1 publicado por la ACL hacia el broker.
/// </summary>
public record DocumentReceivedPayload(
    string Trigger,
    string ObjectKey,
    string MimeType,
    string Checksum,
    long SizeBytes,
    OcrOptionsSnapshot Options,
    int DeadlineSeconds = 120
);

/// <summary>
/// Payload del evento ocr.completed.v1 publicado por el microservicio OCR hacia el broker.
/// </summary>
public record OcrCompletedPayload(
    string Outcome,
    string? ExtractedText,
    string? ArchiveObjectKey,
    string? ArchiveChecksum,
    int PageCount,
    double ProcessingDurationSeconds,
    string EngineUsed,
    string? FailureReason = null,
    bool Retryable = false
);
