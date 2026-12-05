using System.Collections.Concurrent;
using HandlebarsDotNet;
using Mailer.Core.Configuration;
using Microsoft.Extensions.Options;

namespace Mailer.Infrastructure.Mailbox.Rendering;

internal sealed class HandlebarsEmailTemplateRenderer(
    IOptions<EmailBrandingConfiguration> branding,
    TimeProvider timeProvider) : IEmailTemplateRenderer
{
    // HTML: {{x}} is HTML-escaped (user input such as a name cannot inject markup), {{{x}}} is raw.
    private static readonly IHandlebars Html = Handlebars.Create(new HandlebarsConfiguration { TextEncoder = new MinimalHtmlEncoder() });

    // Text: nothing to escape; escaping would turn "&" in links into "&amp;".
    private static readonly IHandlebars Text = Handlebars.Create(new HandlebarsConfiguration { NoEscape = true });

    private static readonly ConcurrentDictionary<(EmailTemplate, EmailLanguage, string), HandlebarsTemplate<object, object>> Compiled = new();

    public RenderedEmail Render(EmailTemplate template, EmailLanguage language, string subject, IReadOnlyDictionary<string, object?> model)
    {
        var data = new Dictionary<string, object?>(model)
        {
            ["year"] = timeProvider.GetUtcNow().Year,
            ["app_url"] = branding.Value.AppUrl,
            ["app_url_label"] = AppUrlLabel(branding.Value),
        };
        data.TryAdd("subject", subject);

        return new RenderedEmail(
            subject,
            GetTemplate(template, language, "html", Html)(data),
            GetTemplate(template, language, "txt", Text)(data));
    }

    private static HandlebarsTemplate<object, object> GetTemplate(EmailTemplate template, EmailLanguage language, string extension, IHandlebars engine) =>
        Compiled.GetOrAdd((template, language, extension), _ =>
        {
            var prefix = language == EmailLanguage.En ? "en." : string.Empty;
            return engine.Compile(ReadTemplate($"{prefix}{template.FileName()}.{extension}"));
        });

    private static string ReadTemplate(string fileName)
    {
        var resourceName = $"Mailer.Templates.{fileName}";
        using var stream = typeof(HandlebarsEmailTemplateRenderer).Assembly.GetManifestResourceStream(resourceName)
                           ?? throw new InvalidOperationException($"E-mail template {resourceName} is not embedded");
        using var reader = new StreamReader(stream);
        return reader.ReadToEnd();
    }

    private static string AppUrlLabel(EmailBrandingConfiguration branding)
    {
        if (!string.IsNullOrWhiteSpace(branding.AppUrlLabel)) return branding.AppUrlLabel;
        return Uri.TryCreate(branding.AppUrl, UriKind.Absolute, out var uri) ? uri.Host : branding.AppUrl;
    }
}
