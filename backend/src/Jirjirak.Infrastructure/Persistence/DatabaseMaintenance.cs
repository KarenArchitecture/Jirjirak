using Jirjirak.Application.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;

namespace Jirjirak.Infrastructure.Persistence;

internal sealed class DatabaseMaintenance(AppDbContext db) : IDatabaseMaintenance
{
    public async Task InitializeAsync(CancellationToken cancellationToken = default)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await using var command = db.Database.GetDbConnection().CreateCommand();
        command.Transaction = transaction.GetDbTransaction();

        command.CommandText = "SELECT pg_advisory_xact_lock(14291801)";
        await command.ExecuteNonQueryAsync(cancellationToken);

        foreach (var script in new[] { "Portfolio", "Intake", "Journal" })
        {
            var resource = $"Jirjirak.Schema.{script}.sql";
            await using var stream = typeof(DatabaseMaintenance).Assembly.GetManifestResourceStream(resource)
                ?? throw new InvalidOperationException($"Missing database schema resource: {resource}");
            using var reader = new StreamReader(stream);
            command.CommandText = await reader.ReadToEndAsync(cancellationToken);
            await command.ExecuteNonQueryAsync(cancellationToken);
        }

        await transaction.CommitAsync(cancellationToken);
    }

    public Task<bool> IsAvailableAsync(CancellationToken cancellationToken) =>
        db.Database.CanConnectAsync(cancellationToken);
}
