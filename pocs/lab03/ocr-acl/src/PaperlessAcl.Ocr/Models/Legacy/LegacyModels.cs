namespace PaperlessAcl.Ocr.Models.Legacy;

/// <summary>
/// Representa el documento en el pipeline legado de Paperless-ngx (ConsumableDocument).
/// </summary>
public record LegacyConsumableDocument(
    string SourcePath,
    string OriginalFilename,
    string MimeType,
    string Checksum,
    int? DocumentId = null,
    int? RootDocumentId = null,
    int? MailRuleId = null,
    long SizeBytes = 0
);

/// <summary>
/// Opciones de configuración de OCR leídas desde ApplicationConfiguration y settings de Django.
/// </summary>
public record LegacyOcrConfig(
    string Language = "eng",
    string Mode = "auto",
    string OutputType = "pdfa",
    bool ProduceArchive = true,
    bool AllowRemoteOcr = false,
    int Dpi = 300,
    string? UserArgs = null
);

/// <summary>
/// Estructura de resultado esperada por el modelo legado de Paperless-ngx para persistencia en Document y FileLock.
/// </summary>
public record LegacyDocumentResult(
    int? DocumentId,
    string ExtractedText,
    string? ArchiveFilename,
    string? ArchiveChecksum,
    int PageCount,
    bool IsSuccess,
    string? ErrorMessage = null,
    string? TaskStatus = "SUCCESS"
);
