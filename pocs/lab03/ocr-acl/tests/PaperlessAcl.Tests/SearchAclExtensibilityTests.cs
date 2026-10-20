using System;
using System.Threading.Tasks;
using PaperlessAcl.Abstractions;
using PaperlessAcl.Search;
using Xunit;

namespace PaperlessAcl.Tests;

public class SearchAclExtensibilityTests
{
    [Fact]
    public async Task SearchAclAdapterStub_CanCoexistInSameProject_ReadyForPhase2()
    {
        // Arrange
        var jobStore = new InMemoryJobStore();
        ISearchAclAdapter searchAcl = new SearchAclAdapterStub(jobStore);

        var query = new LegacySearchQuery(
            QueryText: "factura software",
            UserId: "user_dev_01"
        );

        // Act
        var result = await searchAcl.SearchDocumentsAsync(query);

        // Assert: Demuestra que el proyecto unificado compila, opera y está listo para la Fase 2
        Assert.True(result.IsSuccess);
        Assert.NotNull(result.Value);
        Assert.Empty(result.Value.FilteredDocumentIds);
    }
}
