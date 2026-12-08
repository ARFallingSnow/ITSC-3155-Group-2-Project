using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Pathway.Opportunities.Application;
using Pathway.Opportunities.Persistence;

namespace Pathway.Opportunities.Api;

internal class OpportunityEndpoints
{
    public static void MapEndpoints(IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/opportunities").WithTags("Opportunities");

        group.MapGet("/", async (string? status, string? jobType, string? location, OpportunitiesDbContext db, CancellationToken ct) =>
        {
            var query = db.Opportunities.AsQueryable();

            if (!string.IsNullOrWhiteSpace(status)) query = query.Where(o => o.Status == status);
            if (!string.IsNullOrWhiteSpace(jobType)) query = query.Where(o => o.JobType == jobType);
            if (!string.IsNullOrWhiteSpace(location)) query = query.Where(o => o.Location != null && o.Location.Contains(location));

            return Results.Ok(await query.OrderByDescending(o => o.CreatedAt).ToListAsync(ct));
        });

        group.MapPost("/", async (CreateOpportunityCommand cmd, CreateOpportunity useCase, CancellationToken ct) =>
        {
            var created = await useCase.ExecuteAsync(cmd, ct);
            return Results.Created($"/api/opportunities/{created.Id}", created);
        });

        group.MapPost("/{opportunityId:guid}/apply", async (
            Guid opportunityId,
            Guid studentId,
            SubmitApplication useCase,
            CancellationToken ct) =>
        {
            var appResult = await useCase.ExecuteAsync(new SubmitApplicationCommand(studentId, opportunityId), ct);
            return Results.Created($"/api/opportunities/applications/{appResult.Id}", appResult);
        });
    }
}
