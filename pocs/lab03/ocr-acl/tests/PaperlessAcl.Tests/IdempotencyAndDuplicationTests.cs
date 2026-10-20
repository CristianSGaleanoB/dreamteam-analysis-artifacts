using System;
using System.Threading.Tasks;
using PaperlessAcl.Abstractions;
using PaperlessAcl.Ocr.Adapters;
using PaperlessAcl.Ocr.Mock;
using PaperlessAcl.Ocr.Models.Contract;
using Xunit;

namespace PaperlessAcl.Tests;

public class IdempotencyAndDuplicationTests
{
    [Fact]
    public async Task HandleOcrCompletedEventAsync_DuplicateEvent_RejectsWithoutCorruptingState()
    {
        // Arrange
        var jobStore = new InMemoryJobStore();
        var mockOcrService = new MockOcrService();
        var aclAdapter = new OcrAclAdapter(mockOcrService, jobStore);

        var jobId = Guid.NewGuid();
        var correlationId = Guid.NewGuid();

        // Registrar el job previamente en el store
        await jobStore.TryRegisterJobAsync(jobId, correlationId);

        var ocrCompletedPayload = new OcrCompletedPayload(
            Outcome: "SUCCESS",
            ExtractedText: "Primer resultado válido",
            ArchiveObjectKey: $"jobs/{jobId}/output/archive.pdf",
            ArchiveChecksum: "checksum12345",
            PageCount: 1,
            ProcessingDurationSeconds: 0.2,
            EngineUsed: "tesseract"
        );

        var firstEvent = new EventEnvelope<OcrCompletedPayload>(
            EventId: Guid.NewGuid(),
            EventType: "ocr.completed",
            SchemaVersion: "1.0",
            JobId: jobId,
            CorrelationId: correlationId,
            Traceparent: "00-trace-01",
            OccurredAt: DateTimeOffset.UtcNow,
            Payload: ocrCompletedPayload
        );

        // Act 1: Primer procesamiento del evento OcrCompleted
        var firstResult = await aclAdapter.HandleOcrCompletedEventAsync(firstEvent, documentId: 500);

        // Assert 1: El primer procesamiento es exitoso
        Assert.True(firstResult.IsSuccess);
        Assert.Equal("Primer resultado válido", firstResult.Value?.ExtractedText);

        // Act 2: Se recibe un evento OcrCompleted duplicado con el mismo JobId
        var duplicateEvent = firstEvent with
        {
            EventId = Guid.NewGuid(), // Distinto eventId (ej. redelivery del broker) pero mismo JobId
            Payload = ocrCompletedPayload with { ExtractedText = "Texto corrupto de evento duplicado" }
        };

        var duplicateResult = await aclAdapter.HandleOcrCompletedEventAsync(duplicateEvent, documentId: 500);

        // Assert 2: La ACL rechaza el duplicado y protege el estado
        Assert.False(duplicateResult.IsSuccess);
        Assert.Equal("DUPLICATE_EVENT", duplicateResult.ErrorCode);
        Assert.Contains("ya fue aplicado previamente", duplicateResult.ErrorMessage);

        // Assert 3: El estado en el JobStore sigue siendo Completed del trabajo legítimo
        var finalJobRecord = await jobStore.GetJobAsync(jobId);
        Assert.NotNull(finalJobRecord);
        Assert.Equal(JobStatus.Completed, finalJobRecord.Status);
    }
}
