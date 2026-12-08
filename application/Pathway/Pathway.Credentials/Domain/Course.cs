using System;
using System.Collections.Generic;
using System.Text;

namespace Pathway.Credentials.Domain;

public class Course
{
    public Guid Id { get; set; }
    public Guid ProviderUserId { get; set; }
    public required string Title { get; set; }
    public string? Description { get; set; }
    public string? CourseUrl { get; set; }
    public Guid? CertificationId { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}

public class CourseSkill
{
    public Guid CourseId { get; set; }
    public Guid SkillId { get; set; }
}

