using Pathway.Credentials.Domain;
using Pathway.Credentials.Persistence;

namespace Pathway.Credentials.Application;

public record VerifyStudentSkillCommand(Guid StudentId, Guid SkillId);

public class VerifyStudentSkill(CredentialsDbContext db)
{
    public async Task<StudentSkill> ExecuteAsync(VerifyStudentSkillCommand cmd, CancellationToken ct)
    {
        var studentSkill = await db.StudentSkills.FindAsync([cmd.StudentId, cmd.SkillId], ct)
            ?? throw new KeyNotFoundException("Student skill record not found.");

        studentSkill.VerifiedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(ct);
        return studentSkill;
    }
}

