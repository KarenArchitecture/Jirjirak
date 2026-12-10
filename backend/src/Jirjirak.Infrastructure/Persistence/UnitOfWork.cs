using Jirjirak.Application.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Jirjirak.Infrastructure.Persistence;

internal sealed class UnitOfWork(AppDbContext db) : IUnitOfWork
{
    public async Task<int> SaveChangesAsync(CancellationToken ct)
    {
        try
        {
            return await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException exception)
        {
            throw new PersistenceWriteException(exception);
        }
    }
}
