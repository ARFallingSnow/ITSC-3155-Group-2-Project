using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Pathway.Student.User.Api;
using Pathway.Student.User.Application;
using Pathway.Student.User.Persistence;

namespace Pathway.Student.User
{
    public static class StudentUserModule
    {
        public static IServiceCollection AddStudentUserModule(this IServiceCollection services, string connectionString)
        {
            services.AddDbContext<StudentDbContext>(options =>
                options.UseNpgsql(connectionString).UseSnakeCaseNamingConvention());

            services.AddScoped<RegisterUserCommand>();
            return services;
        }

        public static IEndpointRouteBuilder MapStudentUserEndpoints(this IEndpointRouteBuilder app)
        {
            StudentUserEndpoints.MapEndpoints(app);
            return app;
        }
    }
}
