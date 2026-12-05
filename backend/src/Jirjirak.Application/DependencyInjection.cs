using Jirjirak.Application.Projects;
using Microsoft.Extensions.DependencyInjection;
namespace Jirjirak.Application;
public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IProjectService,ProjectService>();
        return services;
    }
}
