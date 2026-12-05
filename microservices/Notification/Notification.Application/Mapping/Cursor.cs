using System.Buffers.Text;
using System.Globalization;
using System.Text;
using Notification.Core.Exceptions;

namespace Notification.Application.Mapping;

/// <summary>Opaque page cursor: the creation time of the last item of the previous page.</summary>
public static class Cursor
{
    public static string Encode(DateTime createdAt) =>
        Base64Url.EncodeToString(Encoding.ASCII.GetBytes(createdAt.Ticks.ToString(CultureInfo.InvariantCulture)));

    public static DateTime? Decode(string? cursor)
    {
        if (string.IsNullOrWhiteSpace(cursor))
        {
            return null;
        }

        try
        {
            var text = Encoding.ASCII.GetString(Base64Url.DecodeFromChars(cursor));
            if (long.TryParse(text, NumberStyles.None, CultureInfo.InvariantCulture, out var ticks)
                && ticks > 0 && ticks <= DateTime.MaxValue.Ticks)
            {
                return new DateTime(ticks, DateTimeKind.Utc);
            }
        }
        catch (FormatException)
        {
        }

        throw new InvalidCursorException();
    }
}
