using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;

namespace Jirjirak.Infrastructure.Intake;

public sealed class ServiceCategory
{
    public string Id { get; init; } = "";
    public string TitleFa { get; set; } = "";
    public string TitleEn { get; set; } = "";
    public string DescFa { get; set; } = "";
    public string DescEn { get; set; } = "";
    public int DisplayOrder { get; set; }
    public bool IsActive { get; set; } = true;
}

public sealed class ProjectRequest
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public string Name { get; init; } = "";
    public string? MobileNumber { get; init; }
    public string Email { get; init; } = "";
    public string? Message { get; init; }
    public int Scope { get; init; }
    public int? Timeline { get; init; }
    public int? Budget { get; init; }
    public string Status { get; set; } = "new";
    public DateTime CreatedAt { get; init; } = DateTime.UtcNow;
    public List<ProjectRequestService> Services { get; init; } = [];
}

public sealed class ProjectRequestService
{
    public Guid ProjectRequestId { get; init; }
    public string ServiceCategoryId { get; init; } = "";
    public string TitleFa { get; init; } = "";
    public string TitleEn { get; init; } = "";
}

public sealed class IntakeDb(DbContextOptions<IntakeDb> options) : DbContext(options)
{
    public DbSet<ServiceCategory> ServiceCategories => Set<ServiceCategory>();
    public DbSet<ProjectRequest> ProjectRequests => Set<ProjectRequest>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<ProjectRequestService>().ToTable("ProjectRequestServices")
            .HasKey(x => new { x.ProjectRequestId, x.ServiceCategoryId });
        model.Entity<ProjectRequestService>().HasOne<ServiceCategory>().WithMany()
            .HasForeignKey(x => x.ServiceCategoryId).OnDelete(DeleteBehavior.Restrict);
    }

    public async Task ApplyInitialSchemaAsync()
    {
        // The legacy portfolio schema is bootstrapped separately with EnsureCreated.
        await using var stream = typeof(IntakeDb).Assembly
            .GetManifestResourceStream("Jirjirak.Intake.Initial.sql")
            ?? throw new InvalidOperationException("Intake schema resource is missing.");
        using var reader = new StreamReader(stream);
        var sql = await reader.ReadToEndAsync();
        await using var transaction = await Database.BeginTransactionAsync();
        // The embedded SQL is static. Execute it verbatim so regex braces are not
        // interpreted as EF Core composite format placeholders.
        await using var command = Database.GetDbConnection().CreateCommand();
        command.Transaction = transaction.GetDbTransaction();
        command.CommandText = sql;
        await command.ExecuteNonQueryAsync();
        await transaction.CommitAsync();
    }
}
