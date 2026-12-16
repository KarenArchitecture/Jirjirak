using Jirjirak.Domain.Entities.Journal;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Jirjirak.Infrastructure.Persistence.Configurations;

public sealed class ArticleConfiguration : IEntityTypeConfiguration<Article>
{
    public void Configure(EntityTypeBuilder<Article> b)
    {
        b.ToTable("articles");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").ValueGeneratedNever();
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
    }
}

public sealed class ArticleTranslationConfiguration : IEntityTypeConfiguration<ArticleTranslation>
{
    public void Configure(EntityTypeBuilder<ArticleTranslation> b)
    {
        b.ToTable("article_translations");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").ValueGeneratedNever();
        b.Property(x => x.ArticleId).HasColumnName("article_id");
        b.Property(x => x.Locale).HasColumnName("locale").HasMaxLength(2);
        b.Property(x => x.Slug).HasColumnName("slug").HasMaxLength(120);
        b.Property(x => x.Title).HasColumnName("title").HasMaxLength(200);
        b.Property(x => x.Excerpt).HasColumnName("excerpt");
        b.Property(x => x.BodyMarkdown).HasColumnName("body_markdown");
        b.Property(x => x.Category).HasColumnName("category").HasMaxLength(100);
        b.Property(x => x.AuthorName).HasColumnName("author_name").HasMaxLength(160);
        b.Property(x => x.CoverImageUrl).HasColumnName("cover_image_url");
        b.Property(x => x.SeoTitle).HasColumnName("seo_title").HasMaxLength(200);
        b.Property(x => x.SeoDescription).HasColumnName("seo_description").HasMaxLength(500);
        b.Property(x => x.IsPublished).HasColumnName("is_published");
        b.Property(x => x.PublishedAt).HasColumnName("published_at");
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        b.HasOne<Article>().WithMany().HasForeignKey(x => x.ArticleId).OnDelete(DeleteBehavior.Restrict);
        b.HasIndex(x => new { x.ArticleId, x.Locale }).IsUnique().HasDatabaseName("IX_article_translations_article_locale");
        b.HasIndex(x => new { x.Locale, x.Slug }).IsUnique().HasDatabaseName("IX_article_translations_locale_slug");
        b.HasIndex(x => new { x.Locale, x.IsPublished, x.PublishedAt }).HasDatabaseName("IX_article_translations_public");
    }
}

