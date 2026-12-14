using System.ComponentModel.DataAnnotations;
using Jirjirak.Api.Contracts;
using Jirjirak.Api.Filters;
using Jirjirak.Application.Intake;
using Microsoft.AspNetCore.Mvc;

namespace Jirjirak.Api.Controllers;

[ApiController]
[Route("api")]
public sealed class IntakeController(IntakeService intake) : ControllerBase
{
    [HttpGet("service-categories")]
    public async Task<IActionResult> PublicCategories(CancellationToken ct) =>
        Ok(await intake.ListCategoriesAsync(true, ct));

    [HttpPost("project-requests")]
    [RequestSizeLimit(32 * 1024)]
    public async Task<IActionResult> Submit(CreateProjectRequest input, CancellationToken ct)
    {
        var result = await intake.SubmitAsync(new SubmitBrief(input.Name, input.Email, input.MobileNumber,
            input.Message, input.ServiceIds, input.Scope!.Value, input.Timeline, input.Budget), ct);

        return result.Id is { } id
            ? StatusCode(StatusCodes.Status201Created, new { id })
            : BadRequest(new { error = result.Error });
    }

    [HttpGet("admin/service-categories")]
    [ServiceFilter(typeof(AdminApiKeyFilter))]
    public async Task<IActionResult> AdminCategories(CancellationToken ct) =>
        Ok(await intake.ListCategoriesAsync(false, ct));

    [HttpPost("admin/service-categories")]
    [ServiceFilter(typeof(AdminApiKeyFilter))]
    public async Task<IActionResult> CreateCategory(EditServiceCategory input, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, await intake.CreateCategoryAsync(ToValues(input), ct));

    [HttpPut("admin/service-categories/{id}")]
    [ServiceFilter(typeof(AdminApiKeyFilter))]
    public async Task<IActionResult> UpdateCategory(string id, EditServiceCategory input, CancellationToken ct) =>
        await intake.UpdateCategoryAsync(id, ToValues(input), ct) is { } category ? Ok(category) : NotFound();

    [HttpDelete("admin/service-categories/{id}")]
    [ServiceFilter(typeof(AdminApiKeyFilter))]
    public async Task<IActionResult> ArchiveCategory(string id, CancellationToken ct) =>
        await intake.ArchiveCategoryAsync(id, ct) ? NoContent() : NotFound();

    [HttpGet("admin/project-requests")]
    [ServiceFilter(typeof(AdminApiKeyFilter))]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<IActionResult> Requests(CancellationToken ct, [FromQuery, Range(0, int.MaxValue)] int offset = 0) =>
        Ok(await intake.ListRequestsAsync(offset, ct));

    [HttpPatch("admin/project-requests/{id:guid}/status")]
    [ServiceFilter(typeof(AdminApiKeyFilter))]
    public async Task<IActionResult> UpdateStatus(Guid id, EditRequestStatus input, CancellationToken ct) =>
        await intake.UpdateStatusAsync(id, input.Status, ct) ? NoContent() : NotFound();

    private static ServiceCategoryValues ToValues(EditServiceCategory input) =>
        new(input.TitleFa, input.TitleEn, input.DescFa, input.DescEn, input.DisplayOrder, input.IsActive);
}
