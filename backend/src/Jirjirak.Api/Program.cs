using Jirjirak.Infrastructure.Intake;
using Jirjirak.Api.Filters;
using Jirjirak.Application;
using Jirjirak.Infrastructure;
using Jirjirak.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

var webRoot = builder.Environment.WebRootPath ?? Path.Combine(builder.Environment.ContentRootPath, "wwwroot");
builder.Environment.WebRootPath = webRoot;
Directory.CreateDirectory(Path.Combine(webRoot, "uploads", "projects"));

builder.Services.AddOpenApi();
builder.Services.AddControllers();
builder.Services.AddScoped<AdminApiKeyFilter>();
builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);

var app = builder.Build();

app.UseStaticFiles();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

await using (var scope = app.Services.CreateAsyncScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await db.Database.EnsureCreatedAsync();
    await scope.ServiceProvider.GetRequiredService<IntakeDb>().ApplyInitialSchemaAsync();
}

app.MapGet("/api/health", async Task<IResult> (AppDbContext db, CancellationToken ct) =>
{
    try
    {
        if (!await db.Database.CanConnectAsync(ct))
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
