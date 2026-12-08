using Microsoft.EntityFrameworkCore;
using Pathway.Credentials.Domain;
using Pathway.Shared.Persistence;

namespace Pathway.Credentials.Persistence;

public class CredentialsDbContext(DbContextOptions<CredentialsDbContext> options) : DbContext(options)
{
    public DbSet<Skill> Skills => Set<Skill>();
    public DbSet<StudentSkill> StudentSkills => Set<StudentSkill>();
    public DbSet<OpportunitySkill> OpportunitySkills => Set<OpportunitySkill>();
    public DbSet<Certification> Certifications => Set<Certification>();
    public DbSet<StudentCertification> StudentCertifications => Set<StudentCertification>();
    public DbSet<Course> Courses => Set<Course>();
    public DbSet<CourseSkill> CourseSkills => Set<CourseSkill>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<StudentSkill>().HasKey(x => new { x.StudentId, x.SkillId });
        modelBuilder.Entity<OpportunitySkill>().HasKey(x => new { x.OpportunityId, x.SkillId });
        modelBuilder.Entity<CourseSkill>().HasKey(x => new { x.CourseId, x.SkillId });

        modelBuilder.Entity<Skill>().HasIndex(x => x.Name).IsUnique();
        modelBuilder.Entity<Certification>().HasIndex(x => x.Name).IsUnique();
        modelBuilder.ConfigureUuidV7PrimaryKeys();
    }
}
