using Jirjirak.Application.Intake;
using Jirjirak.Domain.Entities.Intake;
using Microsoft.EntityFrameworkCore;

namespace Jirjirak.Infrastructure.Persistence.Repositories;

internal sealed class IntakeRepository(AppDbContext db) : IIntakeRepository
{
    public async Task<IReadOnlyList<ServiceCategory>> ListCategoriesAsync(bool activeOnly, CancellationToken ct) =>
        await db.ServiceCategories.AsNoTracking().Where(x => !activeOnly || x.IsActive)
            .OrderBy(x => x.DisplayOrder).ThenBy(x => x.Id).ToListAsync(ct);

    public async Task<IReadOnlyList<ServiceCategory>> FindActiveCategoriesAsync(string[] ids, CancellationToken ct) =>
        await db.ServiceCategories.AsNoTracking().Where(x => x.IsActive && ids.Contains(x.Id)).ToListAsync(ct);

    public Task<ServiceCategory?> FindCategoryAsync(string id, CancellationToken ct) =>
        db.ServiceCategories.FindAsync([id], ct).AsTask();

    public async Task<IReadOnlyList<ProjectRequest>> ListRequestsAsync(int offset, int take, CancellationToken ct) =>
        await db.ProjectRequests.AsNoTracking().Include(x => x.Services)
            .OrderByDescending(x => x.CreatedAt).ThenByDescending(x => x.Id)
            .Skip(offset).Take(take).ToListAsync(ct);

    public Task<ProjectRequest?> FindRequestAsync(Guid id, CancellationToken ct) =>
        db.ProjectRequests.FindAsync([id], ct).AsTask();

    public void AddCategory(ServiceCategory category) => db.ServiceCategories.Add(category);
    public void AddRequest(ProjectRequest request) => db.ProjectRequests.Add(request);
}
