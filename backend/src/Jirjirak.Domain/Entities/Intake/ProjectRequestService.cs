namespace Jirjirak.Domain.Entities.Intake;

public sealed class ProjectRequestService
{
    public Guid ProjectRequestId { get; init; }
    public string ServiceCategoryId { get; init; } = "";
    public string TitleFa { get; init; } = "";
    public string TitleEn { get; init; } = "";
}
