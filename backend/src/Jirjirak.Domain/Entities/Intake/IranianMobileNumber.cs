using System.Text.RegularExpressions;

namespace Jirjirak.Domain.Entities.Intake;

public static class IranianMobileNumber
{
    public static string? Normalize(string value)
    {
        var digits = string.Concat(value.Trim().Select(ch => ch switch
        {
            >= '۰' and <= '۹' => (char)('0' + ch - '۰'),
            >= '٠' and <= '٩' => (char)('0' + ch - '٠'),
            _ => ch
        }));
        var match = Regex.Match(digits, @"\A(?:0|\+98|0098|98)(9[0-9]{9})\z");
        return match.Success ? "+98" + match.Groups[1].Value : null;
    }

}
