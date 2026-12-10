namespace Jirjirak.Application.Persistence;

public interface IDatabaseMaintenance
{
    Task InitializeAsync(CancellationToken cancellationToken = default);
    Task<bool> IsAvailableAsync(CancellationToken cancellationToken);
}
