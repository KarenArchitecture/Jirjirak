using Jirjirak.Domain.Entities.Intake;

namespace Jirjirak.Application.Intake;

public interface IIntakeRepository
{
    Task<IReadOnlyList<ServiceCategory>> ListCategoriesAsync(bool activeOnly, CancellationToken ct);
    Task<IReadOnlyList<ServiceCategory>> FindActiveCategoriesAsync(string[] ids, CancellationToken ct);
    Task<ServiceCategory?> FindCategoryAsync(string id, CancellationToken ct);
    Task<IReadOnlyList<ProjectRequest>> ListRequestsAsync(int offset, int take, CancellationToken ct);
    Task<ProjectRequest?> FindRequestAsync(Guid id, CancellationToken ct);
    void AddCategory(ServiceCategory category);
    void AddRequest(ProjectRequest request);
}
