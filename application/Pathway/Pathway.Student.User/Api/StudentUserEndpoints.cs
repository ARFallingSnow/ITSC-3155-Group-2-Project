using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Pathway.Shared.Api;
using Pathway.Student.User.Application;
using Pathway.Student.User.Persistence;

namespace Pathway.Student.User.Api
{
    internal class StudentUserEndpoints : IEndpointModule
    {
        public static void MapEndpoints(IEndpointRouteBuilder app)
        {
            var group = app.MapGroup("/api/identity").WithTags("Identity");

            group.MapPost("/users", async (RegisterUserCommand cmd, RegisterStudent useCase, CancellationToken ct) =>
            {
                var user = await useCase.ExecuteAsync(cmd, ct);
                return Results.Created($"/api/identity/users/{user.Id}", user);
            });

            group.MapGet("/students/{userId:guid}", async (Guid userId, StudentDbContext db, CancellationToken ct) =>
            {
                var profile = await db.Profile
                    .Include(s => s.User)
                    .FirstOrDefaultAsync(s => s.UserId == userId, ct);

                return profile is null ? Results.NotFound() : Results.Ok(profile);
            });

        }
    }
}
