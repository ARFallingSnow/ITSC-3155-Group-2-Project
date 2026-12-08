using Microsoft.EntityFrameworkCore;
using Pathway.Opportunities.Persistence;

namespace Pathway.Opportunities.Application;

public record SubmitApplicationCommand(Guid StudentId, Guid OpportunityId);

public class SubmitApplication(OpportunitiesDbContext db)
{
    public async Task<Domain.Application> ExecuteAsync(SubmitApplicationCommand cmd, CancellationToken ct)
    {
        var opportunity = await db.Opportunities.FindAsync([cmd.OpportunityId], ct)
            ?? throw new KeyNotFoundException("Opportunity not found.");

        if (opportunity.Status != "open")
            throw new InvalidOperationException("Cannot apply to an opportunity that is not open.");

        var alreadyApplied = await db.Applications
            .AnyAsync(a => a.StudentId == cmd.StudentId && a.OpportunityId == cmd.OpportunityId, ct);

        if (alreadyApplied)
            throw new InvalidOperationException("Student has already applied to this opportunity.");

        var application = new Domain.Application
        {
            StudentId = cmd.StudentId,
            OpportunityId = cmd.OpportunityId
        };

        db.Applications.Add(application);
        await db.SaveChangesAsync(ct);
        return application;
    }
}
