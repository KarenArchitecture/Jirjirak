using Jirjirak.Application.Persistence;
using Jirjirak.Domain.Entities.Intake;

namespace Jirjirak.Application.Intake;

public sealed record SubmitBrief(string Name, string Email, string MobileNumber, string? Message,
    string[] ServiceIds, int Scope, int? Timeline, int? Budget);

public sealed record ServiceCategoryValues(string TitleFa, string TitleEn, string? DescFa,
    string? DescEn, int DisplayOrder, bool IsActive);

public sealed record ServiceCategoryDto(string Id, string TitleFa, string TitleEn, string DescFa,
    string DescEn, int DisplayOrder, bool IsActive)
{
    public static ServiceCategoryDto From(ServiceCategory item) =>
        new(item.Id, item.TitleFa, item.TitleEn, item.DescFa, item.DescEn, item.DisplayOrder, item.IsActive);
}

public sealed record BriefSubmission(Guid? Id, string? Error);
public sealed record RequestPage(IReadOnlyList<ProjectRequestDto> Items, bool HasMore);
public sealed record RequestedServiceDto(Guid ProjectRequestId, string ServiceCategoryId, string TitleFa, string TitleEn);
public sealed record ProjectRequestDto(Guid Id, string Name, string Email, string? Message, DateTime CreatedAt,
    int Scope, int? Timeline, int? Budget, string Status, IReadOnlyList<RequestedServiceDto> Services,
    string? MobileNumber);

public sealed class IntakeService(IIntakeRepository repository, IUnitOfWork unitOfWork)
{
    public async Task<IReadOnlyList<ServiceCategoryDto>> ListCategoriesAsync(bool activeOnly, CancellationToken ct) =>
        (await repository.ListCategoriesAsync(activeOnly, ct)).Select(ServiceCategoryDto.From).ToList();

    public async Task<BriefSubmission> SubmitAsync(SubmitBrief input, CancellationToken ct)
    {
        var mobile = IranianMobileNumber.Normalize(input.MobileNumber);
        if (mobile is null) return new(null, "invalid_mobile_number");

        var ids = input.ServiceIds.Distinct(StringComparer.Ordinal).ToArray();
        var categories = await repository.FindActiveCategoriesAsync(ids, ct);
        if (ids.Length == 0 || categories.Count != ids.Length) return new(null, "invalid_services");

        var request = new ProjectRequest
        {
            Name = input.Name.Trim(),
            Email = input.Email.Trim(),
            MobileNumber = mobile,
            Message = string.IsNullOrWhiteSpace(input.Message) ? null : input.Message.Trim(),
            Scope = input.Scope,
            Timeline = input.Timeline,
            Budget = input.Budget,
            Services = categories.Select(category => new ProjectRequestService
            {
                ServiceCategoryId = category.Id,
                TitleFa = category.TitleFa,
                TitleEn = category.TitleEn
            }).ToList()
        };
        repository.AddRequest(request);
        await unitOfWork.SaveChangesAsync(ct);
        return new(request.Id, null);
    }

    public async Task<ServiceCategoryDto> CreateCategoryAsync(ServiceCategoryValues input, CancellationToken ct)
    {
        var category = new ServiceCategory { Id = Guid.NewGuid().ToString("N") };
        Apply(category, input);
        repository.AddCategory(category);
        await unitOfWork.SaveChangesAsync(ct);
        return ServiceCategoryDto.From(category);
    }

    public async Task<ServiceCategoryDto?> UpdateCategoryAsync(string id, ServiceCategoryValues input, CancellationToken ct)
    {
        var category = await repository.FindCategoryAsync(id, ct);
        if (category is null) return null;

        Apply(category, input);
        await unitOfWork.SaveChangesAsync(ct);
        return ServiceCategoryDto.From(category);
    }

    public async Task<bool> ArchiveCategoryAsync(string id, CancellationToken ct)
    {
        var category = await repository.FindCategoryAsync(id, ct);
        if (category is null) return false;
        category.IsActive = false;
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    public async Task<RequestPage> ListRequestsAsync(int offset, CancellationToken ct)
    {
        const int pageSize = 25;
        var items = await repository.ListRequestsAsync(offset, pageSize + 1, ct);
        var page = items.Take(pageSize).Select(item => new ProjectRequestDto(
            item.Id, item.Name, item.Email, item.Message, item.CreatedAt,
            item.Scope, item.Timeline, item.Budget, item.Status,
            item.Services.Select(service => new RequestedServiceDto(
                service.ProjectRequestId, service.ServiceCategoryId, service.TitleFa, service.TitleEn)).ToList(),
            item.MobileNumber is { } mobile ? "0" + mobile[3..] : null)).ToList();
        return new(page, items.Count > pageSize);
    }

    public async Task<bool> UpdateStatusAsync(Guid id, string status, CancellationToken ct)
    {
        var request = await repository.FindRequestAsync(id, ct);
        if (request is null) return false;
        request.Status = status;
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    private static void Apply(ServiceCategory category, ServiceCategoryValues input)
    {
        category.TitleFa = input.TitleFa.Trim();
        category.TitleEn = input.TitleEn.Trim();
        category.DescFa = input.DescFa?.Trim() ?? "";
        category.DescEn = input.DescEn?.Trim() ?? "";
        category.DisplayOrder = input.DisplayOrder;
        category.IsActive = input.IsActive;
    }
}
