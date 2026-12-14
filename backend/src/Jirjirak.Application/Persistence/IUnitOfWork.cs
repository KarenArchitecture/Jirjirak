namespace Jirjirak.Application.Persistence;

public interface IUnitOfWork
{
    Task<int> SaveChangesAsync(CancellationToken ct);
}

public sealed class PersistenceWriteException(Exception innerException)
    : Exception("The database rejected the write.", innerException);
