using System.Security.Cryptography.X509Certificates;
using Microsoft.AspNetCore.DataProtection;

namespace Vrtx.Api.DataProtection;

public static class DataProtectionServices
{
    // Keys sign cookies and confirmation links; the container's filesystem loses them on every deploy (ADR 0019).
    // Encrypted with a certificate so the database alone can't forge a login cookie (ADR 0023).
    public static IHostApplicationBuilder AddDataProtectionKeys(this IHostApplicationBuilder builder)
    {
        var dataProtection = builder.Services.AddDataProtection().PersistKeysToDbContext<AppDb>();
        var certificate = Certificate(builder.Configuration, "DataProtection:Certificate");
        if (certificate is null)
        {
            return builder.Environment.IsDevelopment()
                ? builder
                : throw new InvalidOperationException(
                    "DataProtection:Certificate is required outside Development; without it the keys are stored unencrypted (ADR 0023).");
        }

        dataProtection.ProtectKeysWithCertificate(certificate);
        // Kept loaded after a rotation until the keys it encrypted have expired (ADR 0023).
        if (Certificate(builder.Configuration, "DataProtection:PreviousCertificate") is { } previous)
        {
            dataProtection.UnprotectKeysWithAnyCertificate(previous);
        }
        return builder;
    }

    // The certificate and its private key in one PEM value, as `just dp-cert` prints them.
    private static X509Certificate2? Certificate(IConfiguration configuration, string key) =>
        configuration[key] is { Length: > 0 } pem ? X509Certificate2.CreateFromPem(pem, pem) : null;
}
