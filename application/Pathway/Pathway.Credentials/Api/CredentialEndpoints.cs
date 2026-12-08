using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Pathway.Credentials.Application;
using Pathway.Credentials.Domain;
using Pathway.Credentials.Persistence;
using Pathway.Shared.Api;

namespace Pathway.Credentials.Api;

public class CredentialEndpoints : IEndpointModule
{
    public static void MapEndpoints(IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/credentials").WithTags("Credentials");

        group.MapGet("/skills", async (CredentialsDbContext db, CancellationToken ct) =>
            Results.Ok(await db.Skills.OrderBy(s => s.Name).ToListAsync(ct)));

        group.MapPost("/skills", async (Skill skill, CredentialsDbContext db, CancellationToken ct) =>
        {
            db.Skills.Add(skill);
            await db.SaveChangesAsync(ct);
            return Results.Created($"/api/credentials/skills/{skill.Id}", skill);
        });

        group.MapPost("/students/{studentId:guid}/skills/{skillId:guid}/verify", async (
            Guid studentId,
            Guid skillId,
            VerifyStudentSkill useCase,
            CancellationToken ct) =>
        {
            var result = await useCase.ExecuteAsync(new VerifyStudentSkillCommand(studentId, skillId), ct);
            return Results.Ok(result);
        });

        group.MapGet("/courses", async (CredentialsDbContext db, CancellationToken ct) =>
            Results.Ok(await db.Courses.OrderByDescending(c => c.CreatedAt).ToListAsync(ct)));
    }
}

