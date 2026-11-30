using Jirjirak.Domain.Entities;
using Jirjirak.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
#nullable disable
namespace Jirjirak.Infrastructure.Persistence.Migrations;
[DbContext(typeof(AppDbContext))]
[Migration("20261130010000_InitialProjectContent")]
public sealed class InitialProjectContent:Migration
{
    protected override void Up(MigrationBuilder m)
    {
        m.CreateTable("projects",columns:t=>new
        {
            id=t.Column<Guid>(type:"uuid",nullable:false),
            slug=t.Column<string>(type:"character varying(120)",maxLength:120,nullable:false),
            department=t.Column<string>(type:"character varying(64)",maxLength:64,nullable:false),
            title_en=t.Column<string>(type:"character varying(160)",maxLength:160,nullable:false),
            title_fa=t.Column<string>(type:"character varying(160)",maxLength:160,nullable:false),
            category_en=t.Column<string>(type:"character varying(160)",maxLength:160,nullable:false),
            category_fa=t.Column<string>(type:"character varying(160)",maxLength:160,nullable:false),
            description_en=t.Column<string>(type:"text",nullable:false),
            description_fa=t.Column<string>(type:"text",nullable:false),
            image_url=t.Column<string>(type:"text",nullable:false),
            accent_color=t.Column<string>(type:"character varying(7)",maxLength:7,nullable:false),
            project_url=t.Column<string>(type:"text",nullable:true),
            year=t.Column<string>(type:"character varying(4)",maxLength:4,nullable:true),
            client=t.Column<string>(type:"character varying(160)",maxLength:160,nullable:true),
            tech_stack=t.Column<string>(type:"jsonb",nullable:false),
            metrics=t.Column<string>(type:"jsonb",nullable:false),
            is_published=t.Column<bool>(type:"boolean",nullable:false),
            display_order=t.Column<int>(type:"integer",nullable:false),
            created_at=t.Column<DateTime>(type:"timestamp with time zone",nullable:false),
            updated_at=t.Column<DateTime>(type:"timestamp with time zone",nullable:false)
        },constraints:t=>t.PrimaryKey("PK_projects",x=>x.id));
        m.CreateIndex("IX_projects_slug","projects","slug",unique:true);
        m.CreateIndex("IX_projects_is_published_display_order","projects",new[]{"is_published","display_order"});
    }
    protected override void Down(MigrationBuilder m)=>m.DropTable("projects");
    protected override void BuildTargetModel(Microsoft.EntityFrameworkCore.ModelBuilder b)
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
