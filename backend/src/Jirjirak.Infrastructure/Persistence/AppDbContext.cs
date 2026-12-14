using Jirjirak.Domain.Entities;
using Jirjirak.Domain.Entities.Intake;
using Jirjirak.Domain.Entities.Journal;
using Microsoft.EntityFrameworkCore;

namespace Jirjirak.Infrastructure.Persistence;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Article> Articles => Set<Article>();
    public DbSet<ArticleTranslation> ArticleTranslations => Set<ArticleTranslation>();
    public DbSet<Project> Projects => Set<Project>();
    public DbSet<ServiceCategory> ServiceCategories => Set<ServiceCategory>();
    public DbSet<ProjectRequest> ProjectRequests => Set<ProjectRequest>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
    }
}
