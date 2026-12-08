namespace Pathway.Credentials.Domain;

public class Skill
{
    public Guid Id { get; set; }
    public required string Name { get; set; }
    public required string SkillType { get; set; }
}

public class StudentSkill
{
    public Guid StudentId { get; set; }
    public Guid SkillId { get; set; }
    public string? Proficiency { get; set; }
    public string? EvidenceUrl { get; set; }
    public DateTimeOffset? VerifiedAt { get; set; }
}

public class OpportunitySkill
{
    public Guid OpportunityId { get; set; }
    public Guid SkillId { get; set; }
    public bool Required { get; set; } = true;
}