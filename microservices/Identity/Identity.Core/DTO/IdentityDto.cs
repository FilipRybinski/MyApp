namespace Identity.Core.DTO;

public sealed record IdentityDto(Guid Id, string Email, string Name, string Surname, PreferencesDto Preferences);
