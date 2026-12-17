using Microsoft.AspNetCore.DataProtection;
using Microsoft.Extensions.DependencyInjection;

namespace Vrtx.Api.Tests;

public class DataProtectionTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    // Keys in the container's filesystem are lost on every deploy, which voids sessions and confirmation links.
    [Fact]
    public async Task ProtectingData_StoresTheKeyInPostgres()
    {
        await factory.ResetDatabaseAsync();
        var app = factory.WithWebHostBuilder(_ => { }); // a fresh host, so it creates its key ring now

        app.Services.GetRequiredService<IDataProtectionProvider>().CreateProtector("test").Protect("x");

        using var scope = app.Services.CreateScope();
        Assert.NotEmpty(scope.ServiceProvider.GetRequiredService<AppDb>().DataProtectionKeys);
    }
}
