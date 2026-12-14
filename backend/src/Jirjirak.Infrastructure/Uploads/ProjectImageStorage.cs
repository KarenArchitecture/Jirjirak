using Jirjirak.Application.Uploads;

namespace Jirjirak.Infrastructure.Uploads;

public sealed class ProjectImageStorage(string webRoot) : IProjectImageStorage
{
    public async Task<string> StoreAsync(Stream image, string extension, CancellationToken cancellationToken)
    {
        var fileName = $"{Guid.NewGuid():N}{extension}";
        var directory = Path.Combine(webRoot, "uploads", "projects");
        Directory.CreateDirectory(directory);
        var path = Path.Combine(directory, fileName);

        try
        {
            await using var destination = new FileStream(path, FileMode.CreateNew, FileAccess.Write,
                FileShare.None, bufferSize: 81920, useAsync: true);
            await image.CopyToAsync(destination, cancellationToken);
        }
        catch
        {
            File.Delete(path);
            throw;
        }

        return $"/uploads/projects/{fileName}";
    }
}
