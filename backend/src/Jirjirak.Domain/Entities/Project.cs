namespace Jirjirak.Domain.Entities;
public sealed class Project
{
    private Project() { }
    public Guid Id { get; private set; }
    public string Slug { get; private set; } = "";
    public string Department { get; private set; } = "";
    public string TitleEn { get; private set; } = "";
    public string TitleFa { get; private set; } = "";
    public string CategoryEn { get; private set; } = "";
    public string CategoryFa { get; private set; } = "";
    public string DescriptionEn { get; private set; } = "";
    public string DescriptionFa { get; private set; } = "";
    public string ImageUrl { get; private set; } = "";
    public string AccentColor { get; private set; } = "#fff083";
    public string? ProjectUrl { get; private set; }
    public string? Year { get; private set; }
    public string? Client { get; private set; }
    public List<string> TechStack { get; private set; } = [];
    public List<ProjectMetric> Metrics { get; private set; } = [];
    public bool IsPublished { get; private set; }
    public int DisplayOrder { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    public static Project Create(ProjectValues v) => new()
    {
        Id = Guid.NewGuid(), CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow,
        Slug = v.Slug, Department = v.Department, TitleEn = v.TitleEn, TitleFa = v.TitleFa,
        CategoryEn = v.CategoryEn, CategoryFa = v.CategoryFa, DescriptionEn = v.DescriptionEn,
        DescriptionFa = v.DescriptionFa, ImageUrl = v.ImageUrl, AccentColor = v.AccentColor,
        ProjectUrl = v.ProjectUrl, Year = v.Year, Client = v.Client, TechStack = v.TechStack,
        Metrics = v.Metrics, IsPublished = v.IsPublished, DisplayOrder = v.DisplayOrder
    };
    public void Update(ProjectValues v)
    {
        Slug = v.Slug; Department = v.Department; TitleEn = v.TitleEn; TitleFa = v.TitleFa;
        CategoryEn = v.CategoryEn; CategoryFa = v.CategoryFa; DescriptionEn = v.DescriptionEn;
        DescriptionFa = v.DescriptionFa; ImageUrl = v.ImageUrl; AccentColor = v.AccentColor;
        ProjectUrl = v.ProjectUrl; Year = v.Year; Client = v.Client; TechStack = v.TechStack;
        Metrics = v.Metrics; IsPublished = v.IsPublished; DisplayOrder = v.DisplayOrder;
        UpdatedAt = DateTime.UtcNow;
    }
}
public sealed record ProjectMetric(string LabelEn, string LabelFa, string Value);
public sealed record ProjectValues(string Slug, string Department, string TitleEn, string TitleFa,
    string CategoryEn, string CategoryFa, string DescriptionEn, string DescriptionFa, string ImageUrl,
    string AccentColor, string? ProjectUrl, string? Year, string? Client, List<string> TechStack,
    List<ProjectMetric> Metrics, bool IsPublished, int DisplayOrder);
