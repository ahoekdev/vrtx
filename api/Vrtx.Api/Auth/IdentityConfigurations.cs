using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Vrtx.Api.Auth;

// Identity names its tables explicitly ("AspNetRoles", ...), which the snake_case convention leaves alone; name them here (ADR 0013).
// The user's id is random, not UUIDv7: a v7 id would reveal when the user signed up (ADR 0016).
public class UserConfiguration : IEntityTypeConfiguration<IdentityUser<Guid>>
{
    public void Configure(EntityTypeBuilder<IdentityUser<Guid>> e)
    {
        e.ToTable("asp_net_users");
        e.Property(x => x.Id).HasDefaultValueSql("uuidv4()");
    }
}

public class RoleConfiguration : IEntityTypeConfiguration<IdentityRole<Guid>>
{
    public void Configure(EntityTypeBuilder<IdentityRole<Guid>> e) => e.ToTable("asp_net_roles");
}

public class RoleClaimConfiguration : IEntityTypeConfiguration<IdentityRoleClaim<Guid>>
{
    public void Configure(EntityTypeBuilder<IdentityRoleClaim<Guid>> e) => e.ToTable("asp_net_role_claims");
}

public class UserClaimConfiguration : IEntityTypeConfiguration<IdentityUserClaim<Guid>>
{
    public void Configure(EntityTypeBuilder<IdentityUserClaim<Guid>> e) => e.ToTable("asp_net_user_claims");
}

public class UserLoginConfiguration : IEntityTypeConfiguration<IdentityUserLogin<Guid>>
{
    public void Configure(EntityTypeBuilder<IdentityUserLogin<Guid>> e) => e.ToTable("asp_net_user_logins");
}

public class UserRoleConfiguration : IEntityTypeConfiguration<IdentityUserRole<Guid>>
{
    public void Configure(EntityTypeBuilder<IdentityUserRole<Guid>> e) => e.ToTable("asp_net_user_roles");
}

public class UserTokenConfiguration : IEntityTypeConfiguration<IdentityUserToken<Guid>>
{
    public void Configure(EntityTypeBuilder<IdentityUserToken<Guid>> e) => e.ToTable("asp_net_user_tokens");
}
