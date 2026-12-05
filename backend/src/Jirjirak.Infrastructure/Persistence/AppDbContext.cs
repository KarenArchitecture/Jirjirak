using Jirjirak.Domain.Entities;
using Jirjirak.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;
namespace Jirjirak.Infrastructure.Persistence;
public sealed class AppDbContext(DbContextOptions<AppDbContext> options):DbContext(options)
{
    public DbSet<Project> Projects=>Set<Project>();
    protected override void OnModelCreating(ModelBuilder b){b.ApplyConfiguration(new ProjectConfiguration());base.OnModelCreating(b);}
}
