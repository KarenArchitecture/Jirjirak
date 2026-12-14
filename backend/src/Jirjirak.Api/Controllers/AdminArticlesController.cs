using System.ComponentModel.DataAnnotations;
using Jirjirak.Api.Filters;
using Jirjirak.Application.Journal;
using Jirjirak.Application.Persistence;
using Microsoft.AspNetCore.Mvc;

namespace Jirjirak.Api.Controllers;

[ApiController]
[Route("api/admin/articles")]
[ServiceFilter(typeof(AdminApiKeyFilter))]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class AdminArticlesController(ArticleService articles) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List(CancellationToken ct) => Ok(await articles.ListAdminAsync(ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct)
    {
        var item = await articles.FindAdminAsync(id, ct);
        return item is null ? NotFound() : Ok(item);
    }

    [HttpPost]
    public Task<IActionResult> Create(ArticleTranslationRequest request, CancellationToken ct) =>
        WriteAsync(() => articles.CreateAsync(null, request, ct));

    [HttpPost("{articleId:guid}/translations")]
    public Task<IActionResult> CreateTranslation(Guid articleId, ArticleTranslationRequest request, CancellationToken ct) =>
        WriteAsync(() => articles.CreateAsync(articleId, request, ct));

    [HttpPut("{id:guid}")]
    public Task<IActionResult> Update(Guid id, ArticleTranslationRequest request, CancellationToken ct) =>
        WriteAsync(() => articles.UpdateAsync(id, request, ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        try { return await articles.DeleteAsync(id, ct) ? NoContent() : NotFound(); }
        catch (ValidationException ex) { return BadRequest(new { error = ex.Message }); }
        catch (PersistenceWriteException) { return Conflict(new { error = "The write was rejected." }); }
    }

    private async Task<IActionResult> WriteAsync(Func<Task<ArticleDetailDto?>> action)
    {
        try
        {
            var item = await action();
            return item is null ? NotFound() : Ok(item);
        }
        catch (ValidationException ex) { return BadRequest(new { error = ex.Message }); }
        catch (PersistenceWriteException) { return Conflict(new { error = "The write was rejected; the slug or language may already exist." }); }
    }
}

