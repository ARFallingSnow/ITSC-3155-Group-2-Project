using Pathway.Opportunities.Domain;
using Pathway.Opportunities.Persistence;

namespace Pathway.Opportunities.Application;

public record CreateOpportunityCommand(
    Guid CompanyId,
    Guid PostedBy,
    string Title,
    string Description,
    string JobType,
    string? Field,
    string? DegreeLevel,
    string? Location,
    DateOnly? ApplicationDeadline,
    bool PublishImmediately = false);

public class CreateOpportunity(OpportunitiesDbContext db)
{
    public async Task<Opportunity> ExecuteAsync(CreateOpportunityCommand cmd, CancellationToken ct)
    {
        var opportunity = new Opportunity
        {
            CompanyId = cmd.CompanyId,
            PostedBy = cmd.PostedBy,
            Title = cmd.Title.Trim(),
            Description = cmd.Description.Trim(),
            JobType = cmd.JobType,
            Field = cmd.Field,
            DegreeLevel = cmd.DegreeLevel,
            Location = cmd.Location,
            ApplicationDeadline = cmd.ApplicationDeadline,
            Status = cmd.PublishImmediately ? "open" : "draft"
        };

        db.Opportunities.Add(opportunity);
        await db.SaveChangesAsync(ct);
        return opportunity;
    }
}
