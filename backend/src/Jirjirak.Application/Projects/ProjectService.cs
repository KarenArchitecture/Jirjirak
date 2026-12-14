using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;
using Jirjirak.Domain.Entities;
using Jirjirak.Application.Persistence;
namespace Jirjirak.Application.Projects;

public sealed class ProjectService(IProjectRepository repository, IUnitOfWork unitOfWork) : IProjectService
{
    public async Task<IReadOnlyList<ProjectDto>> ListAsync(bool publishedOnly,CancellationToken ct) =>
        (await repository.ListAsync(publishedOnly,ct)).Select(ProjectDto.From).ToList();
    public async Task<ProjectDto> CreateAsync(ProjectUpsertRequest r,CancellationToken ct)
    {
        var v=Validate(r);
        if(await repository.SlugExistsAsync(v.Slug,null,ct)) throw new ValidationException("این شناسه‌ی آدرس قبلاً استفاده شده است.");
        var p=Project.Create(v); repository.Add(p); await unitOfWork.SaveChangesAsync(ct); return ProjectDto.From(p);
    }
    public async Task<ProjectDto?> UpdateAsync(Guid id,ProjectUpsertRequest r,CancellationToken ct)
    {
        var p=await repository.FindAsync(id,ct); if(p is null)return null;
        var v=Validate(r);
        if(await repository.SlugExistsAsync(v.Slug,id,ct)) throw new ValidationException("این شناسه‌ی آدرس قبلاً استفاده شده است.");
        p.Update(v); await unitOfWork.SaveChangesAsync(ct); return ProjectDto.From(p);
    }
    public async Task<bool> DeleteAsync(Guid id,CancellationToken ct)
    {
        var p=await repository.FindAsync(id,ct); if(p is null)return false;
        repository.Remove(p); await unitOfWork.SaveChangesAsync(ct); return true;
    }
    private static ProjectValues Validate(ProjectUpsertRequest r)
    {
        var slug=r.Slug.Trim().ToLowerInvariant();
        if(!Regex.IsMatch(slug,"^[a-z0-9]+(?:-[a-z0-9]+)*$")) throw new ValidationException("شناسه URL فقط شامل حروف انگلیسی کوچک، عدد و خط تیره باشد؛ نام دامنه مثل .ir وارد نکنید.");
        Req(r.Department,"دسته‌بندی"); Req(r.TitleFa,"عنوان فارسی"); Req(r.TitleEn,"عنوان انگلیسی");
        Req(r.CategoryFa,"دسته‌بندی فارسی"); Req(r.CategoryEn,"دسته‌بندی انگلیسی");
        Req(r.DescriptionFa,"توضیح فارسی"); Req(r.DescriptionEn,"توضیح انگلیسی"); Req(r.ImageUrl,"آدرس تصویر");
        if(string.IsNullOrWhiteSpace(r.AccentColor)||!Regex.IsMatch(r.AccentColor,"^#[0-9a-fA-F]{6}$")) throw new ValidationException("رنگ باید با قالب #RRGGBB باشد.");
        if(r.Year?.Length>4) throw new ValidationException("سال باید حداکثر چهار رقم باشد.");
        return new(slug,r.Department.Trim(),r.TitleEn.Trim(),r.TitleFa.Trim(),r.CategoryEn.Trim(),r.CategoryFa.Trim(),
            r.DescriptionEn.Trim(),r.DescriptionFa.Trim(),r.ImageUrl.Trim(),r.AccentColor.ToLowerInvariant(),
            Blank(r.ProjectUrl),Blank(r.Year),Blank(r.Client),
            (r.TechStack??[]).Where(x=>!string.IsNullOrWhiteSpace(x)).Select(x=>x.Trim()).Distinct().ToList(),
            (r.Metrics??[]).Where(m=>!string.IsNullOrWhiteSpace(m.LabelEn+m.LabelFa+m.Value))
             .Select(m=>new ProjectMetric(m.LabelEn.Trim(),m.LabelFa.Trim(),m.Value.Trim())).ToList(),
            r.IsPublished,Math.Max(0,r.DisplayOrder));
    }
    private static void Req(string s,string label){if(string.IsNullOrWhiteSpace(s))throw new ValidationException($"وارد کردن «{label}» الزامی است.");}
    private static string? Blank(string? s)=>string.IsNullOrWhiteSpace(s)?null:s.Trim();
}
