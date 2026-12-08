namespace Pathway.Credentials.Domain;

public class Certification
{
    public Guid Id { get; set; }
    public required string Name { get; set; }
    public string? IssuingOrganization { get; set; }
}

public class StudentCertification
{
    public Guid Id { get; set; }
    public Guid StudentId { get; set; }
    public Guid CertificationId { get; set; }
    public string? EvidenceUrl { get; set; }
    public DateOnly? EarnedOn { get; set; }
    public DateOnly? ExpiresOn { get; set; }
    public Guid? VerifiedBy { get; set; }
    public DateTimeOffset? VerifiedAt { get; set; }
}
