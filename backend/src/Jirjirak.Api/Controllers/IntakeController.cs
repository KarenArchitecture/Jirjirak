using System.ComponentModel.DataAnnotations;
using Jirjirak.Api.Filters;
using Jirjirak.Infrastructure.Intake;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Jirjirak.Api.Controllers;

[ApiController]
[Route("api")]
public sealed class IntakeController(IntakeDb db) : ControllerBase
{
    [HttpGet("service-categories")]
    public async Task<IActionResult> PublicCategories(CancellationToken ct) =>
        Ok(await Categories().Where(x => x.IsActive).ToListAsync(ct));

    [HttpPost("project-requests")]
    [RequestSizeLimit(32 * 1024)]
    public async Task<IActionResult> Submit(CreateProjectRequest input, CancellationToken ct)
    {
        var ids = input.ServiceIds.Distinct(StringComparer.Ordinal).ToArray();
        var categories = await db.ServiceCategories
            .Where(x => x.IsActive && ids.Contains(x.Id)).ToListAsync(ct);
        if (categories.Count != ids.Length)
            return BadRequest(new { error = "invalid_services" });

        var request = new ProjectRequest
        {
            Name = input.Name.Trim(),
            Email = input.Email.Trim(),
            Message = string.IsNullOrWhiteSpace(input.Message) ? null : input.Message.Trim(),
            Scope = input.Scope!.Value,
            Timeline = input.Timeline,
            Budget = input.Budget,
            Services = categories.Select(x => new ProjectRequestService
            {
                ServiceCategoryId = x.Id,
                TitleFa = x.TitleFa,
                TitleEn = x.TitleEn
            }).ToList()
        };
        db.ProjectRequests.Add(request);
        await db.SaveChangesAsync(ct);
        return StatusCode(StatusCodes.Status201Created, new { request.Id });
    }

    [HttpGet("admin/service-categories")]
    [ServiceFilter(typeof(AdminApiKeyFilter))]
    public async Task<IActionResult> AdminCategories(CancellationToken ct) =>
        Ok(await Categories().ToListAsync(ct));

    [HttpPost("admin/service-categories")]
    [ServiceFilter(typeof(AdminApiKeyFilter))]
    public async Task<IActionResult> CreateCategory(EditServiceCategory input, CancellationToken ct)
    {
        var category = new ServiceCategory { Id = Guid.NewGuid().ToString("N") };
        Apply(category, input);
        db.ServiceCategories.Add(category);
        await db.SaveChangesAsync(ct);
        return StatusCode(StatusCodes.Status201Created, category);
    }

    [HttpPut("admin/service-categories/{id}")]
    [ServiceFilter(typeof(AdminApiKeyFilter))]
    public async Task<IActionResult> UpdateCategory(string id, EditServiceCategory input, CancellationToken ct)
    {
        var category = await db.ServiceCategories.FindAsync([id], ct);
        if (category is null) return NotFound();

        Apply(category, input);
        await db.SaveChangesAsync(ct);
        return Ok(category);
    }

    [HttpDelete("admin/service-categories/{id}")]
    [ServiceFilter(typeof(AdminApiKeyFilter))]
    public async Task<IActionResult> ArchiveCategory(string id, CancellationToken ct)
    {
        var category = await db.ServiceCategories.FindAsync([id], ct);
        if (category is null) return NotFound();

        category.IsActive = false;
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpGet("admin/project-requests")]
    [ServiceFilter(typeof(AdminApiKeyFilter))]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<IActionResult> Requests(CancellationToken ct, [FromQuery, Range(0, int.MaxValue)] int offset = 0)
    {
        const int pageSize = 25;
        var items = await db.ProjectRequests.AsNoTracking().Include(x => x.Services)
            .OrderByDescending(x => x.CreatedAt).ThenByDescending(x => x.Id)
            .Skip(offset).Take(pageSize + 1).ToListAsync(ct);
        return Ok(new { items = items.Take(pageSize), hasMore = items.Count > pageSize });
    }

    [HttpPatch("admin/project-requests/{id:guid}/status")]
    [ServiceFilter(typeof(AdminApiKeyFilter))]
    public async Task<IActionResult> UpdateStatus(Guid id, EditRequestStatus input, CancellationToken ct)
    {
        var request = await db.ProjectRequests.FindAsync([id], ct);
        if (request is null) return NotFound();

        request.Status = input.Status;
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    private IQueryable<ServiceCategory> Categories() =>
        db.ServiceCategories.AsNoTracking().OrderBy(x => x.DisplayOrder).ThenBy(x => x.Id);

    private static void Apply(ServiceCategory category, EditServiceCategory input)
    {
        category.TitleFa = input.TitleFa.Trim();
        category.TitleEn = input.TitleEn.Trim();
        category.DescFa = input.DescFa?.Trim() ?? "";
        category.DescEn = input.DescEn?.Trim() ?? "";
        category.DisplayOrder = input.DisplayOrder;
        category.IsActive = input.IsActive;
    }
}

public sealed record CreateProjectRequest(
    [Required, StringLength(160)] string Name,
    [Required, EmailAddress, StringLength(254)] string Email,
    [StringLength(4000)] string? Message,
    [Required, MinLength(1), MaxLength(50)] string[] ServiceIds,
    [Required, Range(0, 3)] int? Scope,
    [Range(0, 3)] int? Timeline,
    [Range(0, 3)] int? Budget);

public sealed record EditServiceCategory(
    [Required, StringLength(160)] string TitleFa,
    [Required, StringLength(160)] string TitleEn,
    [StringLength(500)] string? DescFa,
    [StringLength(500)] string? DescEn,
    [Range(0, 9999)] int DisplayOrder,
    bool IsActive = true);

public sealed record EditRequestStatus(
    [Required, RegularExpression("^(new|in_review|contacted|closed)$")] string Status);
