using System.ComponentModel.DataAnnotations;
using Jirjirak.Application.Journal;
using Microsoft.AspNetCore.Mvc;

namespace Jirjirak.Api.Controllers;

[ApiController]
[Route("api/articles/{locale}")]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class ArticlesController(ArticleService articles) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List(string locale, CancellationToken ct)
    {
        try { return Ok(await articles.ListPublishedAsync(locale, ct)); }
        catch (ValidationException) { return NotFound(); }
    }

    [HttpGet("{slug}")]
    public async Task<IActionResult> Get(string locale, string slug, CancellationToken ct)
    {
        try
        {
            var item = await articles.FindPublishedAsync(locale, slug, ct);
            return item is null ? NotFound() : Ok(item);
        }
        catch (ValidationException) { return NotFound(); }
    }
}

