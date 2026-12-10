using Jirjirak.Domain.Entities;
using Jirjirak.Domain.Entities.Intake;
using Microsoft.EntityFrameworkCore;

namespace Jirjirak.Infrastructure.Persistence;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Project> Projects => Set<Project>();
    public DbSet<ServiceCategory> ServiceCategories => Set<ServiceCategory>();
    public DbSet<ProjectRequest> ProjectRequests => Set<ProjectRequest>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
    }
}
