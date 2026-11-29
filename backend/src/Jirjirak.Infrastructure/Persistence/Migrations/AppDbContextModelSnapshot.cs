using System.Text.Json;
using Jirjirak.Domain.Entities;
using Jirjirak.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
#nullable disable
namespace Jirjirak.Infrastructure.Persistence.Migrations;
[DbContext(typeof(AppDbContext))]
public sealed class AppDbContextModelSnapshot:ModelSnapshot
{
    protected override void BuildModel(ModelBuilder b)
    {
        b.HasAnnotation("ProductVersion","10.0.15").HasAnnotation("Relational:MaxIdentifierLength",63);
        b.Entity<Project>(e=>
        {
            e.Property<Guid>("Id").HasColumnName("id").HasColumnType("uuid");
            e.Property<string>("Slug").HasColumnName("slug").HasMaxLength(120).IsRequired();
            e.Property<string>("Department").HasColumnName("department").HasMaxLength(64).IsRequired();
            e.Property<string>("TitleEn").HasColumnName("title_en").HasMaxLength(160).IsRequired();
            e.Property<string>("TitleFa").HasColumnName("title_fa").HasMaxLength(160).IsRequired();
            e.Property<string>("CategoryEn").HasColumnName("category_en").HasMaxLength(160).IsRequired();
            e.Property<string>("CategoryFa").HasColumnName("category_fa").HasMaxLength(160).IsRequired();
            e.Property<string>("DescriptionEn").HasColumnName("description_en").IsRequired();
            e.Property<string>("DescriptionFa").HasColumnName("description_fa").IsRequired();
            e.Property<string>("ImageUrl").HasColumnName("image_url").IsRequired();
            e.Property<string>("AccentColor").HasColumnName("accent_color").HasMaxLength(7).IsRequired();
            e.Property<string>("ProjectUrl").HasColumnName("project_url");
            e.Property<string>("Year").HasColumnName("year").HasMaxLength(4);
            e.Property<string>("Client").HasColumnName("client").HasMaxLength(160);
            e.Property<List<string>>("TechStack").HasColumnName("tech_stack").HasColumnType("jsonb").HasConversion(new ValueConverter<List<string>,string>(v=>JsonSerializer.Serialize(v,JsonSerializerOptions.Default),v=>JsonSerializer.Deserialize<List<string>>(v,JsonSerializerOptions.Default)??new List<string>()));
            e.Property<List<ProjectMetric>>("Metrics").HasColumnName("metrics").HasColumnType("jsonb").HasConversion(new ValueConverter<List<ProjectMetric>,string>(v=>JsonSerializer.Serialize(v,JsonSerializerOptions.Default),v=>JsonSerializer.Deserialize<List<ProjectMetric>>(v,JsonSerializerOptions.Default)??new List<ProjectMetric>()));
            e.Property<bool>("IsPublished").HasColumnName("is_published");
            e.Property<int>("DisplayOrder").HasColumnName("display_order");
            e.Property<DateTime>("CreatedAt").HasColumnName("created_at").HasColumnType("timestamp with time zone");
            e.Property<DateTime>("UpdatedAt").HasColumnName("updated_at").HasColumnType("timestamp with time zone");
            e.HasKey("Id"); e.HasIndex("Slug").IsUnique().HasDatabaseName("IX_projects_slug"); e.HasIndex("IsPublished","DisplayOrder").HasDatabaseName("IX_projects_is_published_display_order"); e.ToTable("projects");
        });
    }
}
