namespace Jirjirak.Application.Uploads;

public interface IProjectImageStorage
{
    Task<string> StoreAsync(Stream image, string extension, CancellationToken cancellationToken);
}
