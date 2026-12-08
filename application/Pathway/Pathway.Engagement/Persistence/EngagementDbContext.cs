using Microsoft.EntityFrameworkCore;
using Pathway.Engagement.Domain;
using Pathway.Shared.Persistence;

namespace Pathway.Engagement.Persistence;

public class EngagementDbContext(DbContextOptions<EngagementDbContext> options) : DbContext(options)
{
    public DbSet<CampusEvent> Events => Set<CampusEvent>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<Message> Messages => Set<Message>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ConfigureUuidV7PrimaryKeys();
    }
}