using Jirjirak.Domain.Entities;
using Jirjirak.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
#nullable disable
namespace Jirjirak.Infrastructure.Persistence.Migrations;
[DbContext(typeof(AppDbContext))]
public sealed class AppDbContextModelSnapshot:ModelSnapshot
{
    protected override void BuildModel(ModelBuilder b)
    {
        b.HasAnnotation("ProductVersion","10.0.15").HasAnnotation("Relational:MaxIdentifierLength",63);
        Npgsql.EntityFrameworkCore.PostgreSQL.NpgsqlModelBuilderExtensions.UseIdentityByDefaultColumns(b);
        b.Entity<Project>(e=>
        {
            e.Property<Guid>("Id").ValueGeneratedOnAdd().HasColumnName("id").HasColumnType("uuid");
            e.Property<string>("Slug").HasColumnName("slug").HasMaxLength(120).HasColumnType("character varying(120)").IsRequired();
            e.Property<string>("Department").HasColumnName("department").HasMaxLength(64).HasColumnType("character varying(64)").IsRequired();
            e.Property<string>("TitleEn").HasColumnName("title_en").HasMaxLength(160).HasColumnType("character varying(160)").IsRequired();
            e.Property<string>("TitleFa").HasColumnName("title_fa").HasMaxLength(160).HasColumnType("character varying(160)").IsRequired();
            e.Property<string>("CategoryEn").HasColumnName("category_en").HasMaxLength(160).HasColumnType("character varying(160)").IsRequired();
            e.Property<string>("CategoryFa").HasColumnName("category_fa").HasMaxLength(160).HasColumnType("character varying(160)").IsRequired();
            e.Property<string>("DescriptionEn").HasColumnName("description_en").HasColumnType("text").IsRequired();
            e.Property<string>("DescriptionFa").HasColumnName("description_fa").HasColumnType("text").IsRequired();
            e.Property<string>("ImageUrl").HasColumnName("image_url").HasColumnType("text").IsRequired();
            e.Property<string>("AccentColor").HasColumnName("accent_color").HasMaxLength(7).HasColumnType("character varying(7)").IsRequired();
            e.Property<string>("ProjectUrl").HasColumnName("project_url").HasColumnType("text");
            e.Property<string>("Year").HasColumnName("year").HasMaxLength(4).HasColumnType("character varying(4)");
            e.Property<string>("Client").HasColumnName("client").HasMaxLength(160).HasColumnType("character varying(160)");
            e.Property<string>("TechStack").IsRequired().HasColumnName("tech_stack").HasColumnType("jsonb");
            e.Property<string>("Metrics").IsRequired().HasColumnName("metrics").HasColumnType("jsonb");
            e.Property<bool>("IsPublished").HasColumnName("is_published").HasColumnType("boolean");
            e.Property<int>("DisplayOrder").HasColumnName("display_order").HasColumnType("integer");
            e.Property<DateTime>("CreatedAt").HasColumnName("created_at").HasColumnType("timestamp with time zone");
            e.Property<DateTime>("UpdatedAt").HasColumnName("updated_at").HasColumnType("timestamp with time zone");
            e.HasKey("Id"); e.HasIndex("Slug").IsUnique().HasDatabaseName("IX_projects_slug"); e.HasIndex("IsPublished","DisplayOrder").HasDatabaseName("IX_projects_is_published_display_order"); e.ToTable("projects");
        });
    }
}
