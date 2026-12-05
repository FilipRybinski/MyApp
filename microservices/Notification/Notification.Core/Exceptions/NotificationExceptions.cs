using Shared.Core.Exceptions;

namespace Notification.Core.Exceptions;

/// <summary>The notification does not exist, expired, or the user cannot see it.</summary>
public sealed class NotificationNotFoundException(Guid id) : CustomException($"Notification {id} was not found")
{
    public override int StatusCode => 404;
    public override string Code => "NOT_FOUND";
}

/// <summary>The recipient of a message does not exist.</summary>
public sealed class RecipientNotFoundException(Guid id) : CustomException($"User {id} was not found")
{
    public override int StatusCode => 404;
    public override string Code => "NOT_FOUND";
}

public sealed class CannotMessageYourselfException() : CustomException("You cannot send a message to yourself")
{
    public override string Code => "VALIDATION_FAILED";
}

public sealed class InvalidCursorException() : CustomException("The cursor is invalid")
{
    public override string Code => "VALIDATION_FAILED";
}

/// <summary>Too many user-to-user messages in the last hour.</summary>
public sealed class TooManyMessagesException(TimeSpan retryAfter)
    : CustomException("Too many messages, try again later")
{
    public override int StatusCode => 429;
    public override string Code => "TOO_MANY_ATTEMPTS";
    public override TimeSpan? RetryAfter => retryAfter;
    public override object[] MessageArgs => [Math.Max(1, (int)Math.Ceiling(retryAfter.TotalMinutes))];
}

public sealed class InvalidFilterException(string value)
    : CustomException($"Unknown filter '{value}', use all, updates or messages")
{
    public override object[] MessageArgs => [value];
    public override string Code => "VALIDATION_FAILED";
}
