using ActionTokens.Contracts;

namespace ActionTokens.Core.Configuration;

public sealed class ActionTokensConfiguration
{
    /// <summary>Defaults per purpose. A purpose missing here uses <see cref="PurposeSettings"/> defaults.</summary>
    public Dictionary<ActionTokenPurpose, PurposeSettings> Purposes { get; set; } = new();

    /// <summary>How long expired tokens are kept (for support and audit) before the cleanup deletes them.</summary>
    public TimeSpan RetainExpiredFor { get; set; } = TimeSpan.FromDays(7);

    /// <summary>How often the cleanup runs.</summary>
    public TimeSpan CleanupInterval { get; set; } = TimeSpan.FromHours(1);

    public PurposeSettings For(ActionTokenPurpose purpose) =>
        Purposes.TryGetValue(purpose, out var settings) ? settings : new PurposeSettings();
}

public sealed class PurposeSettings
{
    /// <summary>Lifetime used when the request does not give one.</summary>
    public TimeSpan Lifetime { get; set; } = TimeSpan.FromHours(1);

    /// <summary>Longest lifetime a request may ask for.</summary>
    public TimeSpan MaxLifetime { get; set; } = TimeSpan.FromDays(7);

    /// <summary>Minimal time between two tokens for the same subject, so links cannot be used to flood a mailbox.</summary>
    public TimeSpan Cooldown { get; set; } = TimeSpan.FromMinutes(1);
}
