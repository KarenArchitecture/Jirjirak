using Jirjirak.Domain.Entities;
namespace Jirjirak.Application.Projects;

public sealed record ProjectMetricDto(string LabelEn, string LabelFa, string Value);
public sealed record ProjectDto(Guid Id, string Slug, string Department, string TitleEn, string TitleFa,
    string CategoryEn, string CategoryFa, string DescriptionEn, string DescriptionFa, string ImageUrl,
    string AccentColor, string? ProjectUrl, string? Year, string? Client, IReadOnlyList<string> TechStack,
    IReadOnlyList<ProjectMetricDto> Metrics, bool IsPublished, int DisplayOrder, DateTime CreatedAt, DateTime UpdatedAt)
{
    public static ProjectDto From(Project p) => new(p.Id,p.Slug,p.Department,p.TitleEn,p.TitleFa,p.CategoryEn,p.CategoryFa,
        p.DescriptionEn,p.DescriptionFa,p.ImageUrl,p.AccentColor,p.ProjectUrl,p.Year,p.Client,p.TechStack,
        p.Metrics.Select(m=>new ProjectMetricDto(m.LabelEn,m.LabelFa,m.Value)).ToList(),p.IsPublished,p.DisplayOrder,p.CreatedAt,p.UpdatedAt);
}
public sealed class ProjectUpsertRequest
{
    public string Slug { get; init; } = ""; public string Department { get; init; } = "";
    public string TitleEn { get; init; } = ""; public string TitleFa { get; init; } = "";
    public string CategoryEn { get; init; } = ""; public string CategoryFa { get; init; } = "";
    public string DescriptionEn { get; init; } = ""; public string DescriptionFa { get; init; } = "";
    public string ImageUrl { get; init; } = ""; public string AccentColor { get; init; } = "#fff083";
    public string? ProjectUrl { get; init; } public string? Year { get; init; } public string? Client { get; init; }
    public string[] TechStack { get; init; } = []; public ProjectMetricDto[] Metrics { get; init; } = [];
    public bool IsPublished { get; init; } public int DisplayOrder { get; init; }
}
public interface IProjectRepository
{
    Task<IReadOnlyList<Project>> ListAsync(bool publishedOnly,CancellationToken ct);
    Task<Project?> FindAsync(Guid id,CancellationToken ct);
    Task<bool> SlugExistsAsync(string slug,Guid? exceptId,CancellationToken ct);
    void Add(Project project); void Remove(Project project);
}
public interface IUnitOfWork { IProjectRepository Projects { get; } Task<int> SaveChangesAsync(CancellationToken ct); }
public interface IProjectService
{
    Task<IReadOnlyList<ProjectDto>> ListAsync(bool publishedOnly,CancellationToken ct);
    Task<ProjectDto> CreateAsync(ProjectUpsertRequest request,CancellationToken ct);
    Task<ProjectDto?> UpdateAsync(Guid id,ProjectUpsertRequest request,CancellationToken ct);
    Task<bool> DeleteAsync(Guid id,CancellationToken ct);
}
