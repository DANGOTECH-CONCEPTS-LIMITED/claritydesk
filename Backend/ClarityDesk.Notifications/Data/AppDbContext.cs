using ClarityDesk.Notifications.Models;
using Microsoft.EntityFrameworkCore;

namespace ClarityDesk.Notifications.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<PushSubscription> PushSubscriptions => Set<PushSubscription>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<PushSubscription>(entity =>
        {
            entity.HasKey(x => x.Id);

            entity.Property(x => x.Token)
                .IsRequired()
                .HasColumnType("longtext");

            entity.Property(x => x.Platform)
                .HasMaxLength(50);

            entity.HasIndex(x => x.Token)
                .IsUnique();
        });
    }
}