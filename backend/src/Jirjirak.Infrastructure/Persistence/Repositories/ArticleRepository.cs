using Jirjirak.Application.Journal;
using Jirjirak.Domain.Entities.Journal;
using Microsoft.EntityFrameworkCore;

namespace Jirjirak.Infrastructure.Persistence.Repositories;

internal sealed class ArticleRepository(AppDbContext db) : IArticleRepository
{
    public async Task<IReadOnlyList<ArticleSummaryDto>> ListAsync(string? locale, bool publishedOnly, CancellationToken ct)
    {
        var query = db.ArticleTranslations.AsNoTracking();
        if (locale is not null) query = query.Where(x => x.Locale == locale);
        if (publishedOnly) query = query.Where(x => x.IsPublished);
        return await query.OrderByDescending(x => x.PublishedAt ?? x.UpdatedAt)
            .ThenBy(x => x.Id)
            .Select(x => new ArticleSummaryDto(x.Id, x.ArticleId, x.Locale, x.Slug,
                x.Title, x.Excerpt, x.Category, x.AuthorName, x.CoverImageUrl,
                x.SeoTitle, x.SeoDescription, x.IsPublished, x.PublishedAt, x.CreatedAt, x.UpdatedAt))
            .ToListAsync(ct);
    }

    public Task<ArticleTranslation?> FindAsync(Guid id, CancellationToken ct) =>
        db.ArticleTranslations.FirstOrDefaultAsync(x => x.Id == id, ct);

    public Task<ArticleTranslation?> FindPublishedAsync(string locale, string slug, CancellationToken ct) =>
        db.ArticleTranslations.AsNoTracking().FirstOrDefaultAsync(x => x.Locale == locale && x.Slug == slug && x.IsPublished, ct);

    public async Task<IReadOnlyList<ArticleAlternateDto>> PublishedAlternatesAsync(Guid articleId, CancellationToken ct) =>
        await db.ArticleTranslations.AsNoTracking()
            .Where(x => x.ArticleId == articleId && x.IsPublished).OrderBy(x => x.Locale)
            .Select(x => new ArticleAlternateDto(x.Locale, x.Slug)).ToListAsync(ct);

    public Task<bool> ArticleExistsAsync(Guid articleId, CancellationToken ct) =>
        db.Articles.AnyAsync(x => x.Id == articleId, ct);
    public Task<bool> LocaleExistsAsync(Guid articleId, string locale, CancellationToken ct) =>
        db.ArticleTranslations.AnyAsync(x => x.ArticleId == articleId && x.Locale == locale, ct);
    public Task<bool> SlugExistsAsync(string locale, string slug, Guid? exceptId, CancellationToken ct) =>
        db.ArticleTranslations.AnyAsync(x => x.Locale == locale && x.Slug == slug && (!exceptId.HasValue || x.Id != exceptId.Value), ct);
    public void Add(Article article) => db.Articles.Add(article);
    public void Add(ArticleTranslation translation) => db.ArticleTranslations.Add(translation);
    public void Remove(ArticleTranslation translation) => db.ArticleTranslations.Remove(translation);
}

