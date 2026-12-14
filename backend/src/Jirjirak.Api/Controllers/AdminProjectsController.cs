using System.ComponentModel.DataAnnotations;
using Jirjirak.Api.Filters;
using Jirjirak.Application.Projects;
using Microsoft.AspNetCore.Mvc;
using Jirjirak.Application.Persistence;
namespace Jirjirak.Api.Controllers;
[ApiController]
[Route("api/admin/projects")]
[ServiceFilter(typeof(AdminApiKeyFilter))]
public sealed class AdminProjectsController(IProjectService projects):ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<ProjectDto>>> Get(CancellationToken ct)=>Ok(await projects.ListAsync(false,ct));
    [HttpPost]
    public async Task<ActionResult<ProjectDto>> Create(ProjectUpsertRequest request,CancellationToken ct)
    {
        try{return Ok(await projects.CreateAsync(request,ct));}
        catch(ValidationException ex){return BadRequest(new{error=ex.Message});}
        catch(PersistenceWriteException){return Conflict(new{error="ذخیره انجام نشد؛ شناسه‌ی آدرس احتمالاً تکراری است."});}
    }
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ProjectDto>> Update(Guid id,ProjectUpsertRequest request,CancellationToken ct)
    {
        try{var p=await projects.UpdateAsync(id,request,ct);return p is null?NotFound():Ok(p);}
        catch(ValidationException ex){return BadRequest(new{error=ex.Message});}
        catch(PersistenceWriteException){return Conflict(new{error="ذخیره انجام نشد؛ شناسه‌ی آدرس احتمالاً تکراری است."});}
    }
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id,CancellationToken ct)=>
        await projects.DeleteAsync(id,ct)?NoContent():NotFound();
}
