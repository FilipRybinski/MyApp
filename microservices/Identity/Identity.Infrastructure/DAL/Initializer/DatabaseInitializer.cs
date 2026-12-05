using Identity.Core.Dictionary;
using Identity.Core.Entities;
using Identity.Infrastructure.DAL.Context;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace Identity.Infrastructure.DAL.Initializer;

internal sealed class DatabaseInitializer(IServiceProvider serviceProvider) : IHostedService
{
    private static readonly string[] Roles =
    [
        UserRoleDictionary.User,
        UserRoleDictionary.Moderator,
        UserRoleDictionary.Administrator
    ];

    public async Task StartAsync(CancellationToken cancellationToken)
    {
        await using var scope = serviceProvider.CreateAsyncScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<IdentityDbContext>();
        await dbContext.Database.MigrateAsync(cancellationToken);

        var existing = await dbContext.Roles.Select(r => r.Name).ToListAsync(cancellationToken);
        var missing = Roles.Except(existing).Select(name => new Role(name)).ToList();
        if (missing.Count == 0)
        {
            return;
        }

        dbContext.Roles.AddRange(missing);
        await dbContext.SaveChangesAsync(cancellationToken);
    }

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;
}
