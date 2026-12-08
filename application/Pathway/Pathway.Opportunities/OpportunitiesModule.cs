using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Pathway.Opportunities.Api;
using Pathway.Opportunities.Application;
using Pathway.Opportunities.Persistence;

namespace Pathway.Opportunities;

public static class OpportunitiesModule
{
    public static IServiceCollection AddOpportunitiesModule(this IServiceCollection services, string connectionString)
    {
        services.AddDbContext<OpportunitiesDbContext>(options =>
            options.UseNpgsql(connectionString).UseSnakeCaseNamingConvention());

        services.AddScoped<CreateOpportunity>();
        services.AddScoped<SubmitApplication>();
        return services;
    }

    public static IEndpointRouteBuilder MapOpportunitiesEndpoints(this IEndpointRouteBuilder app)
    {
        OpportunityEndpoints.MapEndpoints(app);
        return app;
    }
}