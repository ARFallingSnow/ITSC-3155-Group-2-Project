using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Pathway.Engagement.Application;
using Pathway.Engagement.Persistence;
using Pathway.Shared.Api;

namespace Pathway.Engagement.Api;

public class EngagementEndpoints : IEndpointModule
{
    public static void MapEndpoints(IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/engagement").WithTags("Engagement");

        group.MapGet("/events", async (EngagementDbContext db, CancellationToken ct) =>
            Results.Ok(await db.Events.OrderBy(e => e.StartsAt).ToListAsync(ct)));

        group.MapGet("/notifications/{recipientId:guid}", async (Guid recipientId, EngagementDbContext db, CancellationToken ct) =>
        {
            var unread = await db.Notifications
                .Where(n => n.RecipientId == recipientId && !n.IsRead)
                .OrderByDescending(n => n.CreatedAt)
                .ToListAsync(ct);

            return Results.Ok(unread);
        });

        group.MapPost("/messages", async (SendMessageCommand cmd, SendMessageUseCase useCase, CancellationToken ct) =>
        {
            var msg = await useCase.ExecuteAsync(cmd, ct);
            return Results.Created($"/api/engagement/messages/{msg.Id}", msg);
        });
    }
}

