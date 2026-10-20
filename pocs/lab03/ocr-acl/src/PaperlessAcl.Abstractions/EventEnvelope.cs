using System;

namespace PaperlessAcl.Abstractions;

/// <summary>
/// Envelope de evento asíncrono según la especificación del contrato AsyncAPI v1 del proyecto.
/// </summary>
public record EventEnvelope<T>(
    Guid EventId,
    string EventType,
    string SchemaVersion,
    Guid JobId,
    Guid CorrelationId,
    string Traceparent,
    DateTimeOffset OccurredAt,
    T Payload
);
