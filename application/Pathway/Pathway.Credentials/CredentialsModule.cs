using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Pathway.Credentials.Api;
using Pathway.Credentials.Application;
using Pathway.Credentials.Persistence;

namespace Pathway.Credentials;

public static class CredentialsModule
{
    public static IServiceCollection AddCredentialsModule(this IServiceCollection services, string connectionString)
    {
        services.AddDbContext<CredentialsDbContext>(options =>
            options.UseNpgsql(connectionString).UseSnakeCaseNamingConvention());

        services.AddScoped<VerifyStudentSkill>();
        return services;
    }

    public static IEndpointRouteBuilder MapCredentialsEndpoints(this IEndpointRouteBuilder app)
    {
        CredentialEndpoints.MapEndpoints(app);
        return app;
    }
}
