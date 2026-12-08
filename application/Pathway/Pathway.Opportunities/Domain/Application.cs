namespace Pathway.Opportunities.Domain
{
    public class Application
    {
        public Guid Id { get; set; }
        public Guid StudentId { get; set; }
        public Guid OpportunityId { get; set; }
        public string Status { get; set; } = "submitted";
        public DateTimeOffset AppliedAt { get; set; } = DateTimeOffset.UtcNow;
        public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;
    }
}
