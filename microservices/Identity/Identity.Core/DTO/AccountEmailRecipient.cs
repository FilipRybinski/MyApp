namespace Identity.Core.DTO;

/// <summary>What an account e-mail needs to know about its recipient.</summary>
/// <param name="Language">Preferred e-mail language: <c>pl</c> or <c>en</c>.</param>
public sealed record AccountEmailRecipient(Guid Id, string Email, string Name, string Language, bool IsEmailConfirmed);
