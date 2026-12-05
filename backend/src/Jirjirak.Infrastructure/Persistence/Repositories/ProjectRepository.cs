using Jirjirak.Application.Projects;
using Jirjirak.Domain.Entities;
using Microsoft.EntityFrameworkCore;
namespace Jirjirak.Infrastructure.Persistence.Repositories;
public sealed class ProjectRepository(AppDbContext db):IProjectRepository
{
    public async Task<IReadOnlyList<Project>> ListAsync(bool publishedOnly,CancellationToken ct)
    {
        var q=db.Projects.AsNoTracking();
        if(publishedOnly)q=q.Where(p=>p.IsPublished);
        return await q.OrderBy(p=>p.DisplayOrder).ThenByDescending(p=>p.CreatedAt).ToListAsync(ct);
    }
    public Task<Project?> FindAsync(Guid id,CancellationToken ct)=>db.Projects.FirstOrDefaultAsync(p=>p.Id==id,ct);
    public Task<bool> SlugExistsAsync(string slug,Guid? exceptId,CancellationToken ct)=>db.Projects.AnyAsync(p=>p.Slug==slug&&(!exceptId.HasValue||p.Id!=exceptId.Value),ct);
    public void Add(Project p)=>db.Projects.Add(p);
    public void Remove(Project p)=>db.Projects.Remove(p);
}
