using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
namespace Jirjirak.Api.Filters;
public sealed class AdminApiKeyFilter(IConfiguration config):IAsyncAuthorizationFilter
{
    public Task OnAuthorizationAsync(AuthorizationFilterContext context)
    {
        var expected=config["Admin:ApiKey"];
        var actual=context.HttpContext.Request.Headers["X-Admin-Key"].ToString();
        if(string.IsNullOrWhiteSpace(expected)||string.IsNullOrWhiteSpace(actual)||
           !CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(expected),Encoding.UTF8.GetBytes(actual)))
            context.Result=new UnauthorizedObjectResult(new{error="کلید مدیر نامعتبر است."});
        return Task.CompletedTask;
    }
}
