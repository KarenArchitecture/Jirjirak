using Jirjirak.Application.Intake;
using Jirjirak.Application.Journal;
using Jirjirak.Application.Projects;
using Microsoft.Extensions.DependencyInjection;
namespace Jirjirak.Application;
public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IProjectService,ProjectService>();
        services.AddScoped<IntakeService>();
        services.AddScoped<ArticleService>();
        return services;
    }
}
