namespace Pathway.Opportunities.Domain
{
    public class Opportunity
    {
        public Guid Id { get; set; }
        public Guid CompanyId { get; set; }
        public Guid PostedBy { get; set; }
        public required string Title { get; set; }
        public required string Description { get; set; }
        public required string JobType { get; set; }
        public string? Field { get; set; }
        public string? DegreeLevel { get; set; }
        public string? Location { get; set; }
        public string Status { get; set; } = "draft";
        public DateOnly? ApplicationDeadline { get; set; }
        public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    }
}
