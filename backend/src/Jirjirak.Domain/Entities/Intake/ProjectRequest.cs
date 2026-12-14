namespace Jirjirak.Domain.Entities.Intake;

public sealed class ProjectRequest
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public string Name { get; init; } = "";
    public string? MobileNumber { get; init; }
    public string Email { get; init; } = "";
    public string? Message { get; init; }
    public int Scope { get; init; }
    public int? Timeline { get; init; }
    public int? Budget { get; init; }
    public string Status { get; set; } = "new";
    public DateTime CreatedAt { get; init; } = DateTime.UtcNow;
    public List<ProjectRequestService> Services { get; init; } = [];
}
