using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Vrtx.Api.Auth;

// Identity's own user type; only the id follows ADR 0002.
public class UserConfiguration : IEntityTypeConfiguration<IdentityUser<Guid>>
{
    public void Configure(EntityTypeBuilder<IdentityUser<Guid>> e)
    {
        e.ToTable("asp_net_users");
        e.Property(x => x.Id).HasDefaultValueSql("uuidv7()");
    }
}
