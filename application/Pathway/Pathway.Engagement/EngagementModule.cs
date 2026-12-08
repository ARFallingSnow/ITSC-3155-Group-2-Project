using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Pathway.Engagement.Api;
using Pathway.Engagement.Application;
using Pathway.Engagement.Persistence;

namespace Pathway.Engagement;

public static class EngagementModule
{
    public static IServiceCollection AddEngagementModule(this IServiceCollection services, string connectionString)
    {
        services.AddDbContext<EngagementDbContext>(options =>
            options.UseNpgsql(connectionString).UseSnakeCaseNamingConvention());

        services.AddScoped<SendMessageUseCase>();
        return services;
    }

    public static IEndpointRouteBuilder MapEngagementEndpoints(this IEndpointRouteBuilder app)
    {
        EngagementEndpoints.MapEndpoints(app);
        return app;
    }
}
