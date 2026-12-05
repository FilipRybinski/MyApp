using Notification.Application;
using Notification.Infrastructure;
using Notification.Infrastructure.Realtime;
using Shared.Infrastructure;
using Shared.Infrastructure.Configuration;

var builder = WebApplication.CreateBuilder(args);

builder.Configuration.AddSharedConfiguration(builder.Environment);

builder.Services
    .AddNotificationApplication()
    .AddNotificationInfrastructure(builder.Configuration, builder.Environment)
    .AddControllers();

var app = builder.Build();

app.UseSharedInfrastructure();
app.MapNotificationHub();

app.Run();
