using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;

namespace Shared.Infrastructure.Validation;

internal static class Extensions
{
    public static IServiceCollection AddRequestValidation(this IServiceCollection services)
    {
        services.Configure<MvcOptions>(options => options.Filters.Add<ValidationFilter>());
        // PostConfigure: AddControllers sets its own factory, possibly after this call.
        services.PostConfigure<ApiBehaviorOptions>(options =>
            options.InvalidModelStateResponseFactory = context =>
                new BadRequestObjectResult(ValidationErrors.FromModelState(context.ModelState)));
        return services;
    }
}
