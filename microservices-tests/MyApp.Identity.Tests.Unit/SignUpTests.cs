using Identity.Application.Commands.ResetPassword;
using Identity.Application.Messages;
using Identity.Application.Queries.SignUp;
using Identity.Application.Validators;
using Identity.Core.Configuration;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Time.Testing;

namespace MyApp.Identity.Tests.Unit;

public class SignUpTests
{
    private readonly FakeUserRepository _users = new();

    private static SignUp Valid(
        string email = "anna@example.com",
        string name = "Anna",
        string surname = "Nowak",
        string password = "password1",
        bool acceptTerms = true) =>
        new(email, name, surname, password, acceptTerms);

    private List<(string Field, string Code)> Errors(SignUp request) =>
        new SignUpValidator(_users).Validate(request).Errors.Select(e => (e.PropertyName, e.ErrorCode)).ToList();

    [Fact]
    public void Form_from_the_mockup_is_valid() =>
        Assert.Empty(Errors(Valid()));

    [Fact]
    public void Terms_must_be_accepted() =>
        Assert.Equal([("AcceptTerms", ValidationCodes.TermsNotAccepted)], Errors(Valid(acceptTerms: false)));

    [Theory]
    [InlineData("password")]
    [InlineData("abcdefgh!")]
    public void Password_without_a_digit_is_rejected(string password) =>
        Assert.Equal([("Password", ValidationCodes.PasswordNeedsDigit)], Errors(Valid(password: password)));

    [Fact]
    public void Too_short_password_reports_only_the_length() =>
        Assert.Equal([("Password", "MinimumLengthValidator")], Errors(Valid(password: "abc")));

    [Theory]
    [InlineData("J", true)]
    [InlineData("Kowalska-Nowakowska", true)]
    [InlineData("   ", false)]
    [InlineData("", false)]
    public void Name_and_surname_are_required_up_to_50_characters(string value, bool valid)
    {
        Assert.Equal(valid, !Errors(Valid(name: value)).Any(e => e.Field == "Name"));
        Assert.Equal(valid, !Errors(Valid(surname: value)).Any(e => e.Field == "Surname"));
    }

    [Fact]
    public void Name_longer_than_50_characters_is_rejected() =>
        Assert.Equal([("Name", "MaximumLengthValidator")], Errors(Valid(name: new string('a', 51))));

    [Fact]
    public void Taken_email_is_reported_case_insensitively()
    {
        _users.AddUser("anna@example.com");

        Assert.Equal([("Email", ValidationCodes.EmailTaken)], Errors(Valid(email: " Anna@Example.com ")));
    }

    [Theory]
    [InlineData("password", false)]
    [InlineData("password1", true)]
    public void Reset_password_needs_a_digit_too(string password, bool valid) =>
        Assert.Equal(valid, new ResetPasswordValidator().Validate(new ResetPassword("token", password)).IsValid);

    private SignUpHandler Handler(FakeMessagePublisher publisher, string termsVersion = "2026-12-05") => new(
        _users,
        new FakeRoleRepository(),
        new FakePasswordManager(),
        publisher,
        new FakeRequestLanguage(null),
        new FakeTimeProvider(),
        Options.Create(new TermsConfiguration { CurrentVersion = termsVersion }));

    [Fact]
    public async Task Sign_up_saves_the_terms_version_and_trimmed_names()
    {
        var result = await Handler(new FakeMessagePublisher(), "2027-01").HandleAsync(Valid(name: " Anna ", surname: " Nowak "), default);

        var user = Assert.Single(_users.Users);
        Assert.Equal("2027-01", user.TermsVersion);
        Assert.Equal(user.CreatedAt, user.TermsAcceptedAt);
        Assert.Equal(("Anna", "Nowak"), (result.Name, result.Surname));
    }

    [Fact]
    public async Task Sign_up_queues_the_confirmation_email_instead_of_sending_it()
    {
        var publisher = new FakeMessagePublisher();

        var result = await Handler(publisher).HandleAsync(Valid(), default);

        var message = Assert.IsType<SendAccountEmail>(Assert.Single(publisher.Published));
        Assert.Equal((result.Id, AccountEmailKind.Confirmation), (message.UserId, message.Kind));
    }
}
