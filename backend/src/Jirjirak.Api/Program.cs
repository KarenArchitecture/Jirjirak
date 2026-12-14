using Jirjirak.Application.Uploads;
using Jirjirak.Infrastructure.Uploads;
using Jirjirak.Application.Persistence;
using Jirjirak.Api.Filters;
using Jirjirak.Application;
using Jirjirak.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

var webRoot = builder.Environment.WebRootPath ?? Path.Combine(builder.Environment.ContentRootPath, "wwwroot");
builder.Environment.WebRootPath = webRoot;
Directory.CreateDirectory(Path.Combine(webRoot, "uploads", "projects"));

builder.Services.AddOpenApi();
builder.Services.AddControllers();
builder.Services.AddScoped<AdminApiKeyFilter>();
builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddSingleton<IProjectImageStorage>(new ProjectImageStorage(webRoot));

var app = builder.Build();

app.UseStaticFiles();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

await using (var scope = app.Services.CreateAsyncScope())
{
    await scope.ServiceProvider.GetRequiredService<IDatabaseMaintenance>().InitializeAsync();
}

app.MapGet("/api/health", async Task<IResult> (IDatabaseMaintenance database, CancellationToken ct) =>
{
    try
    {
        if (!await database.IsAvailableAsync(ct))
        {
            return Results.Problem(
                title: "Service unavailable",
                detail: "PostgreSQL is not reachable.",
                statusCode: 503);
        }

        return Results.Ok(new
        {
            status = "Healthy",
            service = "Jirjirak.Api",
            database = "Connected"
        });
    }
    catch (Exception)
    {
        return Results.Problem(
            title: "Service unavailable",
            detail: "PostgreSQL is not reachable.",
            statusCode: 503);
    }
}).WithName("Health");

app.MapControllers();
app.Run();
