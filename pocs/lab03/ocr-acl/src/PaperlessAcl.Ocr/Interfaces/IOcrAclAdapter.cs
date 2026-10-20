using System.Threading;
using System.Threading.Tasks;
using PaperlessAcl.Abstractions;
using PaperlessAcl.Ocr.Models.Contract;
using PaperlessAcl.Ocr.Models.Legacy;

namespace PaperlessAcl.Ocr.Interfaces;

/// <summary>
/// Contrato del adaptador de Anti-Corruption Layer para el módulo OCR.
/// </summary>
public interface IOcrAclAdapter
{
    /// <summary>
    /// Recibe la solicitud del worker legado, traduce al contrato versionado, despacha al OCR y devuelve el resultado adaptado.
    /// </summary>
    Task<AclResult<LegacyDocumentResult>> ProcessDocumentAsync(
        LegacyConsumableDocument legacyDoc,
        LegacyOcrConfig config,
        CancellationToken ct = default
    );

    /// <summary>
    /// Maneja un evento OcrCompleted recibido de forma asíncrona, validando esquemas e idempotencia.
    /// </summary>
    Task<AclResult<LegacyDocumentResult>> HandleOcrCompletedEventAsync(
        EventEnvelope<OcrCompletedPayload> completedEvent,
        int? documentId = null,
        CancellationToken ct = default
    );
}
