using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Vrtx.Api.Lodges;

public class LodgeConfiguration : IEntityTypeConfiguration<Lodge>
{
    public void Configure(EntityTypeBuilder<Lodge> e)
    {
        e.ToTable("lodge");
        e.Property(x => x.Id).HasDefaultValueSql("uuidv7()");
        e.Property(x => x.Name).IsRequired();
        e.Property(x => x.CreatedAt).HasDefaultValueSql("now()");
    }
}
