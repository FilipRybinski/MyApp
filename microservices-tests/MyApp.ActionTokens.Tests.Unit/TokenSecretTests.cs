using ActionTokens.Application.Security;

namespace MyApp.ActionTokens.Tests.Unit;

public class TokenSecretTests
{
    [Fact]
    public void Generate_returns_url_safe_43_character_tokens_that_differ()
    {
        var tokens = Enumerable.Range(0, 100).Select(_ => TokenSecret.Generate()).ToList();

        Assert.All(tokens, t =>
        {
            Assert.Equal(43, t.Length);
            Assert.Matches("^[A-Za-z0-9_-]+$", t);
        });
        Assert.Equal(tokens.Count, tokens.Distinct().Count());
    }

    [Fact]
    public void Hash_is_stable_lower_hex_sha256()
    {
        // echo -n "abc" | sha256sum
        Assert.Equal("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad", TokenSecret.Hash("abc"));
    }
}
