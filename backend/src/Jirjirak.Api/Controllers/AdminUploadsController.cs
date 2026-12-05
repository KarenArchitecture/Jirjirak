using Jirjirak.Api.Filters;
using Microsoft.AspNetCore.Mvc;

namespace Jirjirak.Api.Controllers;

[ApiController]
[Route("api/admin/uploads")]
[ServiceFilter(typeof(AdminApiKeyFilter))]
public sealed class AdminUploadsController(IWebHostEnvironment environment) : ControllerBase
{
    private const long MaxImageSize = 10 * 1024 * 1024;

    [HttpPost("project-image")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(MaxImageSize + 64 * 1024)]
    public async Task<IActionResult> UploadProjectImage([FromForm] IFormFile? file, CancellationToken cancellationToken)
    {
        if (file is null || file.Length == 0)
        {
            return BadRequest(new { error = "یک فایل تصویر انتخاب کنید." });
        }

        if (file.Length > MaxImageSize)
        {
            return StatusCode(StatusCodes.Status413PayloadTooLarge, new { error = "حجم تصویر باید حداکثر ۱۰ مگابایت باشد." });
        }

        var header = new byte[12];
        await using var source = file.OpenReadStream();
        var bytesRead = await source.ReadAsync(header, cancellationToken);

        var isPng = bytesRead >= 8 &&
                    header[0] == 0x89 && header[1] == 0x50 && header[2] == 0x4E && header[3] == 0x47 &&
                    header[4] == 0x0D && header[5] == 0x0A && header[6] == 0x1A && header[7] == 0x0A;
        var isJpeg = bytesRead >= 3 && header[0] == 0xFF && header[1] == 0xD8 && header[2] == 0xFF;
        var isWebp = bytesRead >= 12 &&
                     header[0] == 'R' && header[1] == 'I' && header[2] == 'F' && header[3] == 'F' &&
                     header[8] == 'W' && header[9] == 'E' && header[10] == 'B' && header[11] == 'P';

        var extension = isPng ? ".png" : isJpeg ? ".jpg" : isWebp ? ".webp" : null;
        if (extension is null)
        {
            return BadRequest(new { error = "فایل انتخاب‌شده تصویر JPG، PNG یا WebP معتبر نیست." });
        }

        source.Position = 0;
        var fileName = $"{Guid.NewGuid():N}{extension}";
        var uploadDirectory = Path.Combine(environment.WebRootPath!, "uploads", "projects");
        Directory.CreateDirectory(uploadDirectory);

        var destinationPath = Path.Combine(uploadDirectory, fileName);
        await using (var destination = System.IO.File.Create(destinationPath))
        {
            await source.CopyToAsync(destination, cancellationToken);
        }

        return Ok(new { url = $"/uploads/projects/{fileName}" });
    }
}
