using System;
using System.Collections.Concurrent;
using System.Threading;
using System.Threading.Tasks;

namespace PaperlessAcl.Abstractions;

public class InMemoryJobStore : IJobStore
{
    private readonly ConcurrentDictionary<Guid, JobRecord> _jobs = new();

    public Task<bool> TryRegisterJobAsync(Guid jobId, Guid correlationId, CancellationToken ct = default)
    {
        var record = new JobRecord(
            JobId: jobId,
            CorrelationId: correlationId,
            Status: JobStatus.Pending,
            CreatedAt: DateTimeOffset.UtcNow
        );

        var added = _jobs.TryAdd(jobId, record);
        return Task.FromResult(added);
    }

    public Task<JobRecord?> GetJobAsync(Guid jobId, CancellationToken ct = default)
    {
        _jobs.TryGetValue(jobId, out var record);
        return Task.FromResult(record);
    }

    public Task UpdateJobStatusAsync(Guid jobId, JobStatus status, string? errorReason = null, CancellationToken ct = default)
    {
        _jobs.AddOrUpdate(
            jobId,
            id => new JobRecord(id, Guid.NewGuid(), status, DateTimeOffset.UtcNow, DateTimeOffset.UtcNow, errorReason),
            (id, existing) => existing with
            {
                Status = status,
                CompletedAt = status is JobStatus.Completed or JobStatus.Failed or JobStatus.TimedOut ? DateTimeOffset.UtcNow : existing.CompletedAt,
                ErrorReason = errorReason ?? existing.ErrorReason,
                ProcessAttempts = existing.ProcessAttempts + 1
            }
        );

        return Task.CompletedTask;
    }

    public Task<bool> IsJobAlreadyProcessedAsync(Guid jobId, CancellationToken ct = default)
    {
        if (_jobs.TryGetValue(jobId, out var existing))
        {
            var isProcessed = existing.Status is JobStatus.Completed or JobStatus.Failed or JobStatus.TimedOut;
            return Task.FromResult(isProcessed);
        }

        return Task.FromResult(false);
    }
}
