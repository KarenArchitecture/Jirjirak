using Jirjirak.Domain.Entities.Intake;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Jirjirak.Infrastructure.Persistence.Configurations;

public sealed class ServiceCategoryConfiguration : IEntityTypeConfiguration<ServiceCategory>
{
    public void Configure(EntityTypeBuilder<ServiceCategory> builder)
    {
        builder.ToTable("ServiceCategories");
        builder.Property(x => x.Id).HasMaxLength(80);
        builder.Property(x => x.TitleFa).HasMaxLength(160);
        builder.Property(x => x.TitleEn).HasMaxLength(160);
        builder.Property(x => x.DescFa).HasMaxLength(500);
        builder.Property(x => x.DescEn).HasMaxLength(500);
    }
}

public sealed class ProjectRequestConfiguration : IEntityTypeConfiguration<ProjectRequest>
{
    public void Configure(EntityTypeBuilder<ProjectRequest> builder)
    {
        builder.ToTable("ProjectRequests", table => table.HasCheckConstraint(
            "ProjectRequests_MobileNumber_check", "\"MobileNumber\" ~ '^[+]989[0-9]{9}$'"));
        builder.Property(x => x.Name).HasMaxLength(160);
        builder.Property(x => x.Email).HasMaxLength(254);
        builder.Property(x => x.MobileNumber).HasMaxLength(13);
        builder.Property(x => x.Message).HasMaxLength(4000);
        builder.Property(x => x.Status).HasMaxLength(24);
        builder.HasIndex(x => new { x.CreatedAt, x.Id })
            .IsDescending(true, true).HasDatabaseName("IX_ProjectRequests_CreatedAt");
        builder.HasMany(x => x.Services).WithOne().HasForeignKey(x => x.ProjectRequestId);
    }
}

public sealed class ProjectRequestServiceConfiguration : IEntityTypeConfiguration<ProjectRequestService>
{
    public void Configure(EntityTypeBuilder<ProjectRequestService> builder)
    {
        builder.ToTable("ProjectRequestServices");
        builder.HasKey(x => new { x.ProjectRequestId, x.ServiceCategoryId });
        builder.Property(x => x.ServiceCategoryId).HasMaxLength(80);
        builder.Property(x => x.TitleFa).HasMaxLength(160);
        builder.Property(x => x.TitleEn).HasMaxLength(160);
        builder.HasOne<ServiceCategory>().WithMany().HasForeignKey(x => x.ServiceCategoryId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
