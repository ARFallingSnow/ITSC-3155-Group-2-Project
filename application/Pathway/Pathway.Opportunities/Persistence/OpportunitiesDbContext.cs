using Microsoft.EntityFrameworkCore;
using Pathway.Opportunities.Domain;
using Pathway.Shared.Persistence;

namespace Pathway.Opportunities.Persistence
{
    public class OpportunitiesDbContext(DbContextOptions<OpportunitiesDbContext> options) : DbContext(options)
    {
        public DbSet<Opportunity> Opportunities => Set<Opportunity>();
        public DbSet<Domain.Application> Applications => Set<Domain.Application>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Domain.Application>().HasIndex(x => new { x.StudentId, x.OpportunityId }).IsUnique();
            modelBuilder.ConfigureUuidV7PrimaryKeys();
        }
    }
}
