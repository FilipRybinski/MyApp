using Mailer.Contracts;
using Mailer.Core.Abstractions;
using Mailer.Core.Configuration;
using Mailer.Infrastructure.Mailbox.Handlers;
using Mailer.Infrastructure.Mailbox.Rendering;
using Mailer.Infrastructure.Mailbox.Sending;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace Mailer.Infrastructure.Mailbox;

internal static class Extensions
{
    public static IServiceCollection AddMailbox(this IServiceCollection services, IConfiguration configuration)
    {
        var mailbox = configuration.GetSection(nameof(MailboxConfiguration));
        services.Configure<MailboxConfiguration>(mailbox);
        services.Configure<EmailBrandingConfiguration>(configuration.GetSection(nameof(EmailBrandingConfiguration)));
        services.TryAddSingleton(TimeProvider.System);

        services.AddSingleton<IEmailTemplateRenderer, HandlebarsEmailTemplateRenderer>();
        services.AddSingleton<IEmailComposer, EmailComposer>();

        if (string.IsNullOrWhiteSpace(mailbox[nameof(MailboxConfiguration.PickupDirectory)]))
        {
            services.AddSingleton<IEmailSender, SmtpEmailSender>();
        }
        else
        {
            services.AddSingleton<IEmailSender, PickupDirectoryEmailSender>();
        }

        services.AddScoped<IMailboxHandler<ConfirmationEmail>, ConfirmationEmailMailboxHandler>();
        services.AddScoped<IMailboxHandler<ResetPasswordEmail>, ResetPasswordEmailMailboxHandler>();
        services.AddScoped<IMailboxHandler<NotificationEmail>, NotificationEmailMailboxHandler>();
        return services;
    }
}
