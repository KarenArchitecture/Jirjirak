namespace Jirjirak.Domain.Entities.Journal;

public sealed class Article
{
    private Article() { }
    public Guid Id { get; private set; }
    public DateTime CreatedAt { get; private set; }

    public static Article Create() => new() { Id = Guid.NewGuid(), CreatedAt = DateTime.UtcNow };
}

public sealed class ArticleTranslation
{
    private ArticleTranslation() { }
    public Guid Id { get; private set; }
    public Guid ArticleId { get; private set; }
    public string Locale { get; private set; } = "";
    public string Slug { get; private set; } = "";
    public string Title { get; private set; } = "";
    public string Excerpt { get; private set; } = "";
    public string BodyMarkdown { get; private set; } = "";
    public string? Category { get; private set; }
    public string? AuthorName { get; private set; }
    public string? CoverImageUrl { get; private set; }
    public string? SeoTitle { get; private set; }
    public string? SeoDescription { get; private set; }
    public bool IsPublished { get; private set; }
    public DateTime? PublishedAt { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    public static ArticleTranslation Create(Guid articleId, string locale, ArticleTranslationValues values)
    {
        var translation = new ArticleTranslation
        {
            Id = Guid.NewGuid(), ArticleId = articleId, Locale = locale, CreatedAt = DateTime.UtcNow
        };
        translation.Update(values);
        return translation;
    }

    public void Update(ArticleTranslationValues values)
    {
        Slug = values.Slug;
        Title = values.Title;
        Excerpt = values.Excerpt;
        BodyMarkdown = values.BodyMarkdown;
        Category = values.Category;
        AuthorName = values.AuthorName;
        CoverImageUrl = values.CoverImageUrl;
        SeoTitle = values.SeoTitle;
        SeoDescription = values.SeoDescription;
        if (values.IsPublished && !IsPublished) PublishedAt = DateTime.UtcNow;
        if (!values.IsPublished) PublishedAt = null;
        IsPublished = values.IsPublished;
        UpdatedAt = DateTime.UtcNow;
    }
}

public sealed record ArticleTranslationValues(
    string Slug, string Title, string Excerpt, string BodyMarkdown,
    string? Category, string? AuthorName, string? CoverImageUrl,
    string? SeoTitle, string? SeoDescription, bool IsPublished);

