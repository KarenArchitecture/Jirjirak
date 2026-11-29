using Jirjirak.Application.Projects;
using Jirjirak.Infrastructure.Persistence.Repositories;
namespace Jirjirak.Infrastructure.Persistence;
public sealed class UnitOfWork(AppDbContext db,IProjectRepository projects):IUnitOfWork
{
    public IProjectRepository Projects=>projects;
    public Task<int> SaveChangesAsync(CancellationToken ct)=>db.SaveChangesAsync(ct);
}
