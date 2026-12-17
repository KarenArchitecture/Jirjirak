using Jirjirak.Application.Intake;
using Jirjirak.Application.Journal;
using Jirjirak.Application.Persistence;
using Jirjirak.Application.Projects;
using Jirjirak.Infrastructure.Persistence;
using Jirjirak.Infrastructure.Persistence.Repositories;

using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
namespace Jirjirak.Infrastructure;
public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services,IConfiguration configuration)
    {
        var cs=configuration.GetConnectionString("DefaultConnection");
        if(string.IsNullOrWhiteSpace(cs))throw new InvalidOperationException("ConnectionStrings__DefaultConnection is required.");
        services.AddDbContext<AppDbContext>(o=>o.UseNpgsql(cs));
        services.AddScoped<IIntakeRepository, IntakeRepository>();
        services.AddScoped<IArticleRepository, ArticleRepository>();
        services.AddScoped<IDatabaseMaintenance, DatabaseMaintenance>();
        services.AddScoped<IProjectRepository,ProjectRepository>();
        services.AddScoped<IUnitOfWork,UnitOfWork>();
        return services;
    }
}
