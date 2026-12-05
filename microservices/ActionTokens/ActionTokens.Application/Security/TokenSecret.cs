using System.Buffers.Text;
using System.Security.Cryptography;
using System.Text;

namespace ActionTokens.Application.Security;

/// <summary>Creates token values and the hashes stored in place of them.</summary>
public static class TokenSecret
{
    // 256 bits of randomness: guessing a valid token is not feasible, so a fast hash (no salt, no
    // key stretching) is enough and lets the database find a token by its hash.
    private const int SizeInBytes = 32;

    // Base64Url of 32 bytes is 43 characters; anything far off is not ours and needs no database query.
    private const int MaxTokenLength = 128;

    /// <summary>False for a value that cannot be one of our tokens (empty or far too long).</summary>
    public static bool LooksValid(string? token) =>
        !string.IsNullOrWhiteSpace(token) && token.Length <= MaxTokenLength;

    /// <summary>A new random token, URL-safe (Base64Url, 43 characters).</summary>
    public static string Generate() => Base64Url.EncodeToString(RandomNumberGenerator.GetBytes(SizeInBytes));

    /// <summary>SHA-256 of the token, lower-case hex (64 characters).</summary>
    public static string Hash(string token) =>
        Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(token)));
}
