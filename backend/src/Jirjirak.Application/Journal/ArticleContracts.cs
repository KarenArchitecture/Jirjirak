using Jirjirak.Domain.Entities.Journal;

namespace Jirjirak.Application.Journal;

public sealed class ArticleTranslationRequest
{
    public string Locale { get; init; } = "";
    public string Slug { get; init; } = "";
    public string Title { get; init; } = "";
    public string Excerpt { get; init; } = "";
    public string BodyMarkdown { get; init; } = "";
    public string? Category { get; init; }
    public string? AuthorName { get; init; }
    public string? CoverImageUrl { get; init; }
    public string? SeoTitle { get; init; }
    public string? SeoDescription { get; init; }
    public bool IsPublished { get; init; }
}

public sealed record ArticleSummaryDto(Guid Id, Guid ArticleId, string Locale, string Slug,
    string Title, string Excerpt, string? Category, string? AuthorName, string? CoverImageUrl,
    string? SeoTitle, string? SeoDescription, bool IsPublished, DateTime? PublishedAt,
    DateTime CreatedAt, DateTime UpdatedAt);

public sealed record ArticleAlternateDto(string Locale, string Slug);
public sealed record ArticleDetailDto(ArticleSummaryDto Summary, string BodyMarkdown,
    IReadOnlyList<ArticleAlternateDto> PublishedAlternates);

public interface IArticleRepository
{
    Task<IReadOnlyList<ArticleSummaryDto>> ListAsync(string? locale, bool publishedOnly, CancellationToken ct);
    Task<ArticleTranslation?> FindAsync(Guid id, CancellationToken ct);
    Task<ArticleTranslation?> FindPublishedAsync(string locale, string slug, CancellationToken ct);
    Task<IReadOnlyList<ArticleAlternateDto>> PublishedAlternatesAsync(Guid articleId, CancellationToken ct);
    Task<bool> ArticleExistsAsync(Guid articleId, CancellationToken ct);
    Task<bool> LocaleExistsAsync(Guid articleId, string locale, CancellationToken ct);
    Task<bool> SlugExistsAsync(string locale, string slug, Guid? exceptId, CancellationToken ct);
    void Add(Article article);
    void Add(ArticleTranslation translation);
    void Remove(ArticleTranslation translation);
}

