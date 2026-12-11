using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Vrtx.Api.Lodges;

public class LodgeConfiguration : IEntityTypeConfiguration<Lodge>
{
    public void Configure(EntityTypeBuilder<Lodge> e)
    {
        e.ToTable("lodge");
        e.Property(x => x.Id).HasColumnName("id").HasDefaultValueSql("uuidv7()");
        e.Property(x => x.Name).HasColumnName("name").IsRequired();
        e.Property(x => x.CreatedAt).HasColumnName("created_at").HasDefaultValueSql("now()");
    }
}
