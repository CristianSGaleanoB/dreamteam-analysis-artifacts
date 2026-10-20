using System;
using System.Threading.Tasks;
using PaperlessAcl.Abstractions;
using PaperlessAcl.Ocr.Adapters;
using PaperlessAcl.Ocr.Mock;
using PaperlessAcl.Ocr.Models.Legacy;
using Xunit;

namespace PaperlessAcl.Tests;

public class FailureAndTimeoutTests
{
    [Fact]
    public async Task ProcessDocumentAsync_ServiceTimeout_RetriesAndReturnsControlledTimeoutFailure()
    {
        // Arrange: Mock configurado con delay de 800ms mientras que el timeout de la ACL es de 150ms
        var jobStore = new InMemoryJobStore();
        var mockOcrService = new MockOcrService
        {
            Mode = MockBehaviorMode.SimulateDelay,
            DelayDuration = TimeSpan.FromMilliseconds(800)
        };

        var aclAdapter = new OcrAclAdapter(
            ocrServiceClient: mockOcrService,
            jobStore: jobStore,
            maxRetries: 2,
            timeout: TimeSpan.FromMilliseconds(150)
        );

        var legacyDoc = new LegacyConsumableDocument(
            SourcePath: "/tmp/paperless/scratch/heavy_scan.pdf",
            OriginalFilename: "heavy_scan.pdf",
            MimeType: "application/pdf",
            Checksum: "abc123456",
            SizeBytes: 102400
        );

        var legacyConfig = new LegacyOcrConfig();

        // Act: Delegar procesamiento OCR
        var result = await aclAdapter.ProcessDocumentAsync(legacyDoc, legacyConfig);

        // Assert: La ACL debe capturar el timeout, aplicar los reintentos y retornar un fallo controlado
        Assert.False(result.IsSuccess);
        Assert.Equal("TIMEOUT", result.ErrorCode);
        Assert.True(result.IsRetryable);
        Assert.Equal(3, result.Attempts); // 1 inicial + 2 reintentos
        Assert.Contains("límite", result.ErrorMessage);

        // Verificar que el mock intentó procesar las 3 solicitudes
        Assert.Equal(3, mockOcrService.ReceivedEvents.Count);
    }

    [Fact]
    public async Task ProcessDocumentAsync_ServiceUnavailable_RetriesAndReturnsServiceUnavailableFailure()
    {
        // Arrange: Mock lanza error 503 Service Unavailable
        var jobStore = new InMemoryJobStore();
        var mockOcrService = new MockOcrService
        {
            Mode = MockBehaviorMode.SimulateServiceUnavailable
        };

        var aclAdapter = new OcrAclAdapter(
            ocrServiceClient: mockOcrService,
            jobStore: jobStore,
            maxRetries: 1,
            timeout: TimeSpan.FromSeconds(2)
        );

        var legacyDoc = new LegacyConsumableDocument(
            SourcePath: "/tmp/paperless/scratch/error_doc.pdf",
            OriginalFilename: "error_doc.pdf",
            MimeType: "application/pdf",
            Checksum: "failchecksum",
            SizeBytes: 51200
        );

        var legacyConfig = new LegacyOcrConfig();

        // Act: Delegar procesamiento OCR
        var result = await aclAdapter.ProcessDocumentAsync(legacyDoc, legacyConfig);

        // Assert: Debe retornar fallo tipado SERVICE_UNAVAILABLE tras reintentar
        Assert.False(result.IsSuccess);
        Assert.Equal("SERVICE_UNAVAILABLE", result.ErrorCode);
        Assert.True(result.IsRetryable);
        Assert.Equal(2, result.Attempts); // 1 inicial + 1 reintento
        Assert.Contains("503 Service Unavailable", result.ErrorMessage);
    }
}
