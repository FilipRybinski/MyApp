namespace Mailer.Infrastructure.Mailbox.Rendering;

internal interface IEmailTemplateRenderer
{
    /// <summary>
    /// Renders the HTML and text versions of a template. <paramref name="model"/> uses the template's
    /// variable names (snake_case, e.g. <c>confirm_url</c>); <c>year</c>, <c>app_url</c> and
    /// <c>app_url_label</c> are added here.
    /// </summary>
    RenderedEmail Render(EmailTemplate template, EmailLanguage language, string subject, IReadOnlyDictionary<string, object?> model);
}
