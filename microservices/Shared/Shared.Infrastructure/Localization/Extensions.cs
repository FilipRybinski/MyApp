using System.Linq.Expressions;
using System.Reflection;
using System.Resources;
using FluentValidation;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Localization;
using Microsoft.Extensions.DependencyInjection;
using Shared.Core.Localization;
using Shared.Core.Resources;

namespace Shared.Infrastructure.Localization;

public static class Extensions
{
    /// <summary>Prefix of the resource keys with translated field names, e.g. <c>Field_Email</c>.</summary>
    public const string FieldKeyPrefix = "Field_";

    /// <summary>
    /// Registers message resources of a service (typed .resx class: <c>AddMessages(IdentityMessages.ResourceManager)</c>).
    /// Exception messages are looked up by <c>CustomException.MessageKey</c>, field names by <c>Field_{Property}</c>.
    /// </summary>
    public static IServiceCollection AddMessages(this IServiceCollection services, ResourceManager resources)
    {
        // Inserted first: the service's resources win over the shared ones registered at startup.
        services.Configure<MessageCatalogOptions>(o => o.Resources.Insert(0, resources));
        return services;
    }

    internal static IServiceCollection AddSharedLocalization(this IServiceCollection services)
    {
        services.Configure<MessageCatalogOptions>(o => o.Resources.Add(SharedMessages.ResourceManager));
        services.AddSingleton<MessageCatalog>();
        services.Configure<RequestLocalizationOptions>(options =>
        {
            var cultures = SupportedLanguages.All.ToArray();
            options.SetDefaultCulture(SupportedLanguages.Default);
            options.AddSupportedCultures(cultures);
            options.AddSupportedUICultures(cultures);
            options.FallBackToParentCultures = true;
            options.FallBackToParentUICultures = true;
            // Only the header: the frontend sends the language chosen in the app; no cookie or query string.
            options.RequestCultureProviders = [new AcceptLanguageHeaderRequestCultureProvider()];
        });
        return services;
    }

    internal static WebApplication UseSharedLocalization(this WebApplication app)
    {
        var catalog = app.Services.GetRequiredService<MessageCatalog>();

        // Built-in FluentValidation messages follow CurrentUICulture (it ships Polish and English);
        // the property name in them comes from the Field_{Name} resources.
        ValidatorOptions.Global.DisplayNameResolver = (_, member, _) => DisplayName(catalog, member);

        app.UseRequestLocalization();
        return app;
    }

    private static string? DisplayName(MessageCatalog catalog, MemberInfo? member) =>
        member is null ? null : catalog.Find(FieldKeyPrefix + member.Name);
}
