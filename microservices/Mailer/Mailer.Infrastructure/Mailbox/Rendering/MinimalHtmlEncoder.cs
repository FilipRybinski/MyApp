using System.Text;
using HandlebarsDotNet;

namespace Mailer.Infrastructure.Mailbox.Rendering;

/// <summary>
/// Escapes only what HTML needs (&amp; &lt; &gt; " '): safe in text and quoted attributes, and keeps
/// Polish letters and "=" in links as they are (the default encoders turn them into numeric entities).
/// </summary>
internal sealed class MinimalHtmlEncoder : ITextEncoder
{
    public void Encode(StringBuilder text, TextWriter target)
    {
        foreach (var chunk in text.GetChunks())
        {
            foreach (var c in chunk.Span) Write(c, target);
        }
    }

    public void Encode(string text, TextWriter target)
    {
        foreach (var c in text) Write(c, target);
    }

    public void Encode<T>(T text, TextWriter target) where T : IEnumerator<char>
    {
        while (text.MoveNext()) Write(text.Current, target);
    }

    private static void Write(char c, TextWriter target)
    {
        switch (c)
        {
            case '&': target.Write("&amp;"); break;
            case '<': target.Write("&lt;"); break;
            case '>': target.Write("&gt;"); break;
            case '"': target.Write("&quot;"); break;
            case '\'': target.Write("&#39;"); break;
            default: target.Write(c); break;
        }
    }
}
