namespace InternalClient.Tokens;

/// <summary>
/// Creates the JWT a service presents to another internal service (the Internal authorization policy).
/// </summary>
public interface IInternalTokenFactory
{
    string CreateToken();
}
