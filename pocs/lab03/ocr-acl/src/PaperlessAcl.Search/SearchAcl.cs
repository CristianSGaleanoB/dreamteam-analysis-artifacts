using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using PaperlessAcl.Abstractions;

namespace PaperlessAcl.Search;

/// <summary>
/// Modelo de consulta de búsqueda legado del monolito Paperless-ngx.
/// </summary>
public record LegacySearchQuery(
    string QueryText,
    string UserId,
    IReadOnlyList<string>? RequiredTags = null,
    int Page = 1,
    int PageSize = 25
);

/// <summary>
/// Resultado de búsqueda tras aplicar el filtro de permisos en el monolito (Django Guardian).
/// </summary>
public record LegacySearchResult(
    IReadOnlyList<int> FilteredDocumentIds,
    int TotalCount,
    TimeSpan SearchDuration
);

/// <summary>
/// Contrato del adaptador de ACL para el futuro microservicio de búsqueda (Fase 2 del Capstone).
/// </summary>
public interface ISearchAclAdapter
{
    Task<AclResult<LegacySearchResult>> SearchDocumentsAsync(LegacySearchQuery query, CancellationToken ct = default);
    Task<AclResult<bool>> RequestIndexAsync(int documentId, Guid correlationId, CancellationToken ct = default);
}

/// <summary>
/// Implementación preliminar (Stub) de la ACL de búsqueda, preparada para recibir la lógica de la Fase 2 en la misma solución.
/// </summary>
public class SearchAclAdapterStub : ISearchAclAdapter
{
    private readonly IJobStore _jobStore;

    public SearchAclAdapterStub(IJobStore jobStore)
    {
        _jobStore = jobStore ?? throw new ArgumentNullException(nameof(jobStore));
    }

    public Task<AclResult<LegacySearchResult>> SearchDocumentsAsync(LegacySearchQuery query, CancellationToken ct = default)
    {
        // En Fase 2: delegará al microservicio OpenSearch y aplicará permisos en el monolito
        var dummyResult = new LegacySearchResult(
            FilteredDocumentIds: new List<int>(),
            TotalCount: 0,
            SearchDuration: TimeSpan.Zero
        );

        return Task.FromResult(AclResult<LegacySearchResult>.Success(dummyResult));
    }

    public Task<AclResult<bool>> RequestIndexAsync(int documentId, Guid correlationId, CancellationToken ct = default)
    {
        // En Fase 2: publicará IndexRequested a través del Event Broker
        return Task.FromResult(AclResult<bool>.Success(true));
    }
}
