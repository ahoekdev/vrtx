using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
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

    // Readable keys let anyone with the database forge a login cookie (ADR 0023). An expired certificate still works,
    // so the certificate's lifetime is no deadline for rotating it.
    [Theory]
    [InlineData(3650)]
    [InlineData(-1)]
    public async Task WithACertificate_KeysAreStoredEncryptedAndAFreshHostReadsThem(int validForDays)
    {
        await factory.ResetDatabaseAsync();
        var certificate = CertificatePem(DateTimeOffset.UtcNow.AddDays(validForDays));

        var token = Protector(Host(certificate)).Protect("x");

        Assert.All(StoredKeys(), xml => Assert.Contains("encryptedSecret", xml));
        Assert.Equal("x", Protector(Host(certificate)).Unprotect(token));
    }

    // Rotating the certificate must not log everyone out: the old one stays loaded until its keys expire.
    [Fact]
    public async Task AfterRotation_KeysFromThePreviousCertificateStillRead()
    {
        await factory.ResetDatabaseAsync();
        var previous = CertificatePem(DateTimeOffset.UtcNow.AddYears(10));
        var current = CertificatePem(DateTimeOffset.UtcNow.AddYears(10));

        var token = Protector(Host(previous)).Protect("x");

        Assert.ThrowsAny<CryptographicException>(() => Protector(Host(current)).Unprotect(token));
        Assert.Equal("x", Protector(Host(current, previous)).Unprotect(token));
    }

    // A forgotten Railway variable must not quietly store readable keys.
    [Fact]
    public void OutsideDevelopment_WithoutACertificate_RefusesToStart()
    {
        var app = factory.WithWebHostBuilder(b => b.UseEnvironment("Production"));

        var e = Assert.ThrowsAny<Exception>(() => app.Services);
        Assert.Contains("DataProtection:Certificate", e.ToString());
    }

    // A fresh host, so it loads the key ring from Postgres instead of a cached one.
    private WebApplicationFactory<Program> Host(string certificate, string? previousCertificate = null) =>
        factory.WithWebHostBuilder(b =>
        {
            b.UseSetting("DataProtection:Certificate", certificate);
            if (previousCertificate is not null)
            {
                b.UseSetting("DataProtection:PreviousCertificate", previousCertificate);
            }
        });

    private static IDataProtector Protector(WebApplicationFactory<Program> app) =>
        app.Services.GetRequiredService<IDataProtectionProvider>().CreateProtector("test");

    private List<string> StoredKeys()
    {
        using var scope = factory.Services.CreateScope();
        var keys = scope.ServiceProvider.GetRequiredService<AppDb>().DataProtectionKeys.Select(k => k.Xml!).ToList();
        Assert.NotEmpty(keys);
        return keys;
    }

    // What `just dp-cert` prints: a self-signed certificate and its private key, as PEM.
    internal static string CertificatePem(DateTimeOffset notAfter)
    {
        using var rsa = RSA.Create(2048); // smaller than production's 3072, for speed
        var request = new CertificateRequest("CN=vrtx test", rsa, HashAlgorithmName.SHA256, RSASignaturePadding.Pkcs1);
        using var certificate = request.CreateSelfSigned(notAfter.AddYears(-1), notAfter);
        return certificate.ExportCertificatePem() + "\n" + rsa.ExportPkcs8PrivateKeyPem();
    }
}
