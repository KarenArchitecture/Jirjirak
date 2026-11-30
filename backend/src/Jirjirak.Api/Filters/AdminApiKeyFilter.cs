using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
namespace Jirjirak.Api.Filters;
public sealed class AdminApiKeyFilter(IConfiguration config,IWebHostEnvironment environment):IAsyncAuthorizationFilter
{
    public Task OnAuthorizationAsync(AuthorizationFilterContext context)
    {
        if(environment.IsDevelopment())return Task.CompletedTask;
        var expected=config["Admin:ApiKey"];
        var actual=context.HttpContext.Request.Headers["X-Admin-Key"].ToString();
        if(string.IsNullOrWhiteSpace(expected)||string.IsNullOrWhiteSpace(actual)||
           !CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(expected),Encoding.UTF8.GetBytes(actual)))
            context.Result=new UnauthorizedObjectResult(new{error="کلید مدیر نامعتبر است."});
        return Task.CompletedTask;
    }
}
