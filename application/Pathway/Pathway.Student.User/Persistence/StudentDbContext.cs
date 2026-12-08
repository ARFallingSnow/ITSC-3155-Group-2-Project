using Microsoft.EntityFrameworkCore;
using Pathway.Shared.Persistence;

namespace Pathway.Student.User.Persistence
{
    internal class StudentDbContext(DbContextOptions<StudentDbContext> options) : DbContext(options)
    {
        public DbSet<Domain.User> Users => Set<Domain.User>();
        public DbSet<Domain.Profile> Profile => Set<Domain.Profile>();
        public DbSet<Domain.WorkExperience> WorkExperiences => Set<Domain.WorkExperience>();
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Domain.Profile>().HasKey(x => x.UserId);
            modelBuilder.Entity<Domain.Profile>()
                .HasOne(x => x.User)
                .WithOne(u => u.Profile)
                .HasForeignKey<Domain.Profile>(x => x.UserId);

            modelBuilder.Entity<Domain.WorkExperience>().HasKey(x => x.UserId);
            modelBuilder.Entity<Domain.WorkExperience>()
                .HasOne(x => x.Profile)
                .WithMany(x => x.WorkExperience);

            modelBuilder.Entity<Domain.User>().HasIndex(x => x.Email).IsUnique();
            modelBuilder.ConfigureUuidV7PrimaryKeys();
        }
    }
}
