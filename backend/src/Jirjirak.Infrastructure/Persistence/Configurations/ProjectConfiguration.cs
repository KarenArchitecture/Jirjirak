using System.Text.Json;
using Jirjirak.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
namespace Jirjirak.Infrastructure.Persistence.Configurations;

public sealed class ProjectConfiguration : IEntityTypeConfiguration<Project>
{
    public void Configure(EntityTypeBuilder<Project> b)
    {
        b.ToTable("projects"); b.HasKey(x=>x.Id);
        b.Property(x=>x.Id).HasColumnName("id").ValueGeneratedOnAdd();
        b.Property(x=>x.Slug).HasColumnName("slug").HasMaxLength(120).IsRequired();
        b.Property(x=>x.Department).HasColumnName("department").HasMaxLength(64).IsRequired();
        b.Property(x=>x.TitleEn).HasColumnName("title_en").HasMaxLength(160).IsRequired();
        b.Property(x=>x.TitleFa).HasColumnName("title_fa").HasMaxLength(160).IsRequired();
        b.Property(x=>x.CategoryEn).HasColumnName("category_en").HasMaxLength(160).IsRequired();
        b.Property(x=>x.CategoryFa).HasColumnName("category_fa").HasMaxLength(160).IsRequired();
        b.Property(x=>x.DescriptionEn).HasColumnName("description_en").IsRequired();
        b.Property(x=>x.DescriptionFa).HasColumnName("description_fa").IsRequired();
        b.Property(x=>x.ImageUrl).HasColumnName("image_url").IsRequired();
        b.Property(x=>x.AccentColor).HasColumnName("accent_color").HasMaxLength(7).IsRequired();
        b.Property(x=>x.ProjectUrl).HasColumnName("project_url");
        b.Property(x=>x.Year).HasColumnName("year").HasMaxLength(4);
        b.Property(x=>x.Client).HasColumnName("client").HasMaxLength(160);
        b.Property(x=>x.IsPublished).HasColumnName("is_published");
        b.Property(x=>x.DisplayOrder).HasColumnName("display_order");
        b.Property(x=>x.CreatedAt).HasColumnName("created_at").HasColumnType("timestamp with time zone");
        b.Property(x=>x.UpdatedAt).HasColumnName("updated_at").HasColumnType("timestamp with time zone");
        var tc=new ValueConverter<List<string>,string>(v=>JsonSerializer.Serialize(v,JsonSerializerOptions.Default),v=>JsonSerializer.Deserialize<List<string>>(v,JsonSerializerOptions.Default)??new List<string>());
        var tv=new ValueComparer<List<string>>((a,b)=>a!=null&&b!=null&&a.SequenceEqual(b),v=>v.Aggregate(0,(h,x)=>HashCode.Combine(h,x.GetHashCode())),v=>v.ToList());
        b.Property(x=>x.TechStack).HasColumnName("tech_stack").HasColumnType("jsonb").HasConversion(tc).Metadata.SetValueComparer(tv);
        var mc=new ValueConverter<List<ProjectMetric>,string>(v=>JsonSerializer.Serialize(v,JsonSerializerOptions.Default),v=>JsonSerializer.Deserialize<List<ProjectMetric>>(v,JsonSerializerOptions.Default)??new List<ProjectMetric>());
        var mv=new ValueComparer<List<ProjectMetric>>((a,b)=>a!=null&&b!=null&&a.SequenceEqual(b),v=>v.Aggregate(0,(h,x)=>HashCode.Combine(h,x.GetHashCode())),v=>v.ToList());
        b.Property(x=>x.Metrics).HasColumnName("metrics").HasColumnType("jsonb").HasConversion(mc).Metadata.SetValueComparer(mv);
        b.HasIndex(x=>x.Slug).IsUnique().HasDatabaseName("IX_projects_slug");
        b.HasIndex(x=>new{x.IsPublished,x.DisplayOrder}).HasDatabaseName("IX_projects_is_published_display_order");
    }
}
