using Microsoft.EntityFrameworkCore;
using Vrtx.Api.Lodges;

namespace Vrtx.Api;

public class AppDb(DbContextOptions<AppDb> options) : DbContext(options)
{
    public DbSet<Lodge> Lodges => Set<Lodge>();

    protected override void OnModelCreating(ModelBuilder modelBuilder) =>
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDb).Assembly);
}
