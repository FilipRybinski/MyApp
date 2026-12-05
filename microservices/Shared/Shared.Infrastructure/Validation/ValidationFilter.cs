using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace Shared.Infrastructure.Validation;

/// <summary>
/// Validates every action argument that has a registered <see cref="IValidator{T}"/> and answers
/// 400 <c>VALIDATION_FAILED</c> with codes and translated messages. Replaces the deprecated
/// FluentValidation.AspNetCore auto-validation, which kept only the message text.
/// </summary>
internal sealed class ValidationFilter : IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var failures = new List<FluentValidation.Results.ValidationFailure>();
        foreach (var argument in context.ActionArguments.Values)
        {
            if (argument is null)
            {
                continue;
            }

            var validatorType = typeof(IValidator<>).MakeGenericType(argument.GetType());
            if (context.HttpContext.RequestServices.GetService(validatorType) is not IValidator validator)
            {
                continue;
            }

            var result = await validator.ValidateAsync(new ValidationContext<object>(argument),
                context.HttpContext.RequestAborted);
            failures.AddRange(result.Errors);
        }

        if (failures.Count > 0)
        {
            context.Result = new BadRequestObjectResult(ValidationErrors.FromFailures(failures));
            return;
        }

        await next();
    }
}
