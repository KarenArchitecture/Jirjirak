using Jirjirak.Application.Projects;
using Microsoft.AspNetCore.Mvc;
namespace Jirjirak.Api.Controllers;
[ApiController]
[Route("api/projects")]
public sealed class ProjectsController(IProjectService projects):ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<ProjectDto>>> Get(CancellationToken ct)=>
        Ok(await projects.ListAsync(true,ct));
}
