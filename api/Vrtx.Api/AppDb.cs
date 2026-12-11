using Microsoft.EntityFrameworkCore;

namespace Vrtx.Api;

public class AppDb(DbContextOptions<AppDb> options) : DbContext(options)
{
    public DbSet<Lodge> Lodges => Set<Lodge>();

    protected override void OnModelCreating(ModelBuilder modelBuilder) =>
        modelBuilder.Entity<Lodge>(e =>
        {
            e.ToTable("lodge");
            e.Property(x => x.Id).HasColumnName("id").HasDefaultValueSql("uuidv7()");
            e.Property(x => x.Name).HasColumnName("name").IsRequired();
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasDefaultValueSql("now()");
        });
}
