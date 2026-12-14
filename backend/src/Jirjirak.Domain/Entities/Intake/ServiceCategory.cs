namespace Jirjirak.Domain.Entities.Intake;

public sealed class ServiceCategory
{
    public string Id { get; init; } = "";
    public string TitleFa { get; set; } = "";
    public string TitleEn { get; set; } = "";
    public string DescFa { get; set; } = "";
    public string DescEn { get; set; } = "";
    public int DisplayOrder { get; set; }
    public bool IsActive { get; set; } = true;
}
