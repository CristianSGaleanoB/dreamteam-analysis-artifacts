using System;

namespace PaperlessAcl.Abstractions;

public enum JobStatus
{
    Pending,
    Running,
    Completed,
    Failed,
    TimedOut
}

public record JobRecord(
    Guid JobId,
    Guid CorrelationId,
    JobStatus Status,
    DateTimeOffset CreatedAt,
    DateTimeOffset? CompletedAt = null,
    string? ErrorReason = null,
    int ProcessAttempts = 1
);
