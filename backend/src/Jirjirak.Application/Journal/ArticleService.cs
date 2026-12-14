using System.ComponentModel.DataAnnotations;
using System.Text;
using System.Text.RegularExpressions;
using Jirjirak.Application.Persistence;
using Jirjirak.Domain.Entities.Journal;

namespace Jirjirak.Application.Journal;

public sealed class ArticleService(IArticleRepository repository, IUnitOfWork unitOfWork)
{
    public Task<IReadOnlyList<ArticleSummaryDto>> ListAdminAsync(CancellationToken ct) =>
        repository.ListAsync(null, false, ct);

    public Task<IReadOnlyList<ArticleSummaryDto>> ListPublishedAsync(string locale, CancellationToken ct) =>
        repository.ListAsync(ValidateLocale(locale), true, ct);

    public async Task<ArticleDetailDto?> FindAdminAsync(Guid id, CancellationToken ct)
    {
        var item = await repository.FindAsync(id, ct);
        return item is null ? null : await DetailAsync(item, ct);
    }

    public async Task<ArticleDetailDto?> FindPublishedAsync(string locale, string slug, CancellationToken ct)
    {
        var item = await repository.FindPublishedAsync(ValidateLocale(locale), ValidateSlug(locale, slug), ct);
        return item is null ? null : await DetailAsync(item, ct);
    }

    public async Task<ArticleDetailDto?> CreateAsync(Guid? articleId, ArticleTranslationRequest request, CancellationToken ct)
    {
        var locale = ValidateLocale(request.Locale);
        var values = Validate(request, locale);
        if (articleId.HasValue && !await repository.ArticleExistsAsync(articleId.Value, ct)) return null;
        if (articleId.HasValue && await repository.LocaleExistsAsync(articleId.Value, locale, ct))
            throw new ValidationException("This article already has a translation in that language.");
        if (await repository.SlugExistsAsync(locale, values.Slug, null, ct))
            throw new ValidationException("This slug is already in use for this language.");

        if (!articleId.HasValue)
        {
            var article = Article.Create();
            repository.Add(article);
            articleId = article.Id;
        }
        var item = ArticleTranslation.Create(articleId.Value, locale, values);
        repository.Add(item);
        await unitOfWork.SaveChangesAsync(ct);
        return await DetailAsync(item, ct);
    }

    public async Task<ArticleDetailDto?> UpdateAsync(Guid id, ArticleTranslationRequest request, CancellationToken ct)
    {
        var item = await repository.FindAsync(id, ct);
        if (item is null) return null;
        var locale = ValidateLocale(request.Locale);
        if (locale != item.Locale) throw new ValidationException("The translation language cannot be changed.");
        var values = Validate(request, locale);
        if (await repository.SlugExistsAsync(locale, values.Slug, id, ct))
            throw new ValidationException("This slug is already in use for this language.");
        if (item.IsPublished && values.Slug != item.Slug)
            throw new ValidationException("Unpublish the translation before changing its public URL.");
        item.Update(values);
        await unitOfWork.SaveChangesAsync(ct);
        return await DetailAsync(item, ct);
    }

    public async Task<bool> DeleteAsync(Guid id, CancellationToken ct)
    {
        var item = await repository.FindAsync(id, ct);
        if (item is null) return false;
        if (item.IsPublished) throw new ValidationException("Unpublish the translation before deleting it.");
        repository.Remove(item);
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    private async Task<ArticleDetailDto> DetailAsync(ArticleTranslation item, CancellationToken ct) =>
        new(new(item.Id, item.ArticleId, item.Locale, item.Slug, item.Title, item.Excerpt,
            item.Category, item.AuthorName, item.CoverImageUrl, item.SeoTitle, item.SeoDescription,
            item.IsPublished, item.PublishedAt, item.CreatedAt, item.UpdatedAt),
            item.BodyMarkdown, await repository.PublishedAlternatesAsync(item.ArticleId, ct));

    private static string ValidateLocale(string? value) => value switch
    {
        "en" => "en", "fa" => "fa",
        _ => throw new ValidationException("Locale must be en or fa.")
    };

    private static string ValidateSlug(string locale, string? value)
    {
        var slug = (value ?? "").Trim().Normalize(NormalizationForm.FormC).ToLowerInvariant();
        var pattern = locale == "en"
            ? @"\A[a-z0-9]+(?:-[a-z0-9]+)*\z"
            : @"\A[\p{L}\p{Nd}][\p{L}\p{M}\p{Nd}]*(?:-[\p{L}\p{Nd}][\p{L}\p{M}\p{Nd}]*)*\z";
        if (slug.Length > 120 || !Regex.IsMatch(slug, pattern))
            throw new ValidationException("Use a valid language-specific slug of up to 120 characters, separated by hyphens.");
        return slug;
    }

    private static string Text(string? value, int max, string name, bool required = false)
    {
        var result = (value ?? "").Trim();
        if (result.Length > max || (required && result.Length == 0))
            throw new ValidationException($"{name} is invalid (maximum {max} characters).");
        return result;
    }

    private static string? Optional(string? value, int max, string name)
    {
        var result = Text(value, max, name);
        return result.Length == 0 ? null : result;
    }

    private static ArticleTranslationValues Validate(ArticleTranslationRequest request, string locale)
    {
        var cover = Optional(request.CoverImageUrl, 2048, "Cover image");
        if (cover is not null &&
            !Regex.IsMatch(cover, @"\A/(?:assets/images|uploads/articles|uploads/projects)/[a-zA-Z0-9_/-]+\.(?:webp|png|jpg|jpeg)\z", RegexOptions.IgnoreCase))
            throw new ValidationException("Cover image must be a local supported image path.");
        return new(
            ValidateSlug(locale, request.Slug),
            Text(request.Title, 200, "Title", true),
            Text(request.Excerpt, 1000, "Excerpt", request.IsPublished),
            Text(request.BodyMarkdown, 200000, "Body", request.IsPublished),
            Optional(request.Category, 100, "Category"),
            Optional(request.AuthorName, 160, "Author"),
            cover,
            Optional(request.SeoTitle, 200, "SEO title"),
            Optional(request.SeoDescription, 500, "SEO description"),
            request.IsPublished);
    }
}

