using System.ComponentModel.DataAnnotations;

namespace Jirjirak.Api.Contracts;

public sealed record CreateProjectRequest(
    [Required, StringLength(160)] string Name,
    [Required, EmailAddress, StringLength(254)] string Email,
    [Required, StringLength(20)] string MobileNumber,
    [StringLength(4000)] string? Message,
    [Required, MinLength(1), MaxLength(50)] string[] ServiceIds,
    [Required, Range(0, 3)] int? Scope,
    [Range(0, 3)] int? Timeline,
    [Range(0, 3)] int? Budget);

public sealed record EditServiceCategory(
    [Required, StringLength(160)] string TitleFa,
    [Required, StringLength(160)] string TitleEn,
    [StringLength(500)] string? DescFa,
    [StringLength(500)] string? DescEn,
    [Range(0, 9999)] int DisplayOrder,
    bool IsActive = true);

public sealed record EditRequestStatus(
    [Required, RegularExpression("^(new|in_review|contacted|closed)$")] string Status);
