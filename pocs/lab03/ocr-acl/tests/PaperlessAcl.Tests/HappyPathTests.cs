using System;
using System.Linq;
using System.Threading.Tasks;
using PaperlessAcl.Abstractions;
using PaperlessAcl.Ocr.Adapters;
using PaperlessAcl.Ocr.Mock;
using PaperlessAcl.Ocr.Models.Legacy;
using Xunit;

namespace PaperlessAcl.Tests;

public class HappyPathTests
{
    [Fact]
    public async Task ProcessDocumentAsync_HappyPath_TranslatesAndAppliesOcrResult()
    {
        // Arrange: Monolito prepara documento legado y almacén de jobs
        var jobStore = new InMemoryJobStore();
        var mockOcrService = new MockOcrService
        {
            Mode = MockBehaviorMode.Success
        };

        var aclAdapter = new OcrAclAdapter(
            ocrServiceClient: mockOcrService,
            jobStore: jobStore,
            maxRetries: 2,
            timeout: TimeSpan.FromSeconds(5)
        );

        var legacyDoc = new LegacyConsumableDocument(
            SourcePath: "/tmp/paperless/scratch/invoice_1024.pdf",
            OriginalFilename: "factura_cliente_1024.pdf",
            MimeType: "application/pdf",
            Checksum: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
            DocumentId: 1024,
            SizeBytes: 204800
        );

        var legacyConfig = new LegacyOcrConfig(
            Language: "spa",
            Mode: "skip_noarchive", // La ACL debe normalizar "skip_noarchive" a "auto"
            OutputType: "pdfa",
            ProduceArchive: true,
            AllowRemoteOcr: false,
            Dpi: 300
        );

        // Act: El worker del monolito delega el paso OCR a la ACL
        var result = await aclAdapter.ProcessDocumentAsync(legacyDoc, legacyConfig);

        // Assert 1: La ACL responde con éxito al monolito
        Assert.True(result.IsSuccess);
        Assert.NotNull(result.Value);
        Assert.Equal(1024, result.Value.DocumentId);
        Assert.Contains("[OCR EXTRACTED TEXT]", result.Value.ExtractedText);
        Assert.Equal("SUCCESS", result.Value.TaskStatus);
        Assert.NotNull(result.Value.ArchiveFilename);
        Assert.NotNull(result.Value.ArchiveChecksum);
        Assert.Equal(2, result.Value.PageCount);

        // Assert 2: El mock del microservicio recibió el contrato versionado v1 correctamente
        Assert.Single(mockOcrService.ReceivedEvents);
        var receivedEvent = mockOcrService.ReceivedEvents.First();
        Assert.Equal("ocr.document-received", receivedEvent.EventType);
        Assert.Equal("1.0", receivedEvent.SchemaVersion);
        Assert.Equal("REPROCESS", receivedEvent.Payload.Trigger);
        Assert.Equal("auto", receivedEvent.Payload.Options.Mode); // Normalizado por ACL
        Assert.Equal("spa", receivedEvent.Payload.Options.Language);
        Assert.StartsWith("jobs/", receivedEvent.Payload.ObjectKey);

        // Assert 3: El almacén de idempotencia registra el Job como Completed
        var jobRecord = await jobStore.GetJobAsync(receivedEvent.JobId);
        Assert.NotNull(jobRecord);
        Assert.Equal(JobStatus.Completed, jobRecord.Status);
    }
}
