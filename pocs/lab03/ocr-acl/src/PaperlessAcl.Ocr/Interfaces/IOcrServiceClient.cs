using System;
using System.Threading;
using System.Threading.Tasks;
using PaperlessAcl.Abstractions;
using PaperlessAcl.Ocr.Models.Contract;

namespace PaperlessAcl.Ocr.Interfaces;

/// <summary>
/// Abstracción del canal de transporte (Event Broker o Cliente REST de mock) entre la ACL y el servicio OCR.
/// </summary>
public interface IOcrServiceClient
{
    Task<EventEnvelope<OcrCompletedPayload>> ProcessOcrJobAsync(
        EventEnvelope<DocumentReceivedPayload> requestEvent,
        CancellationToken ct = default
    );
}
