namespace Mailer.Infrastructure.Mailbox.Rendering;

/// <summary>A message ready to send: both parts go out as multipart/alternative.</summary>
internal sealed record RenderedEmail(string Subject, string Html, string Text);
