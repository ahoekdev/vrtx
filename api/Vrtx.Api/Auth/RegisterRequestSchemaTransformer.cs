using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.Data;
using Microsoft.AspNetCore.OpenApi;
using Microsoft.Extensions.Options;
using Microsoft.OpenApi;

namespace Vrtx.Api.Auth;

// Identity's RegisterRequest carries no validation attributes, so the spec gets its rules here, for the web app's
// generated Zod schema (ADR 0007).
public sealed class RegisterRequestSchemaTransformer(IOptions<IdentityOptions> identityOptions) : IOpenApiSchemaTransformer
{
    public Task TransformAsync(OpenApiSchema schema, OpenApiSchemaTransformerContext context, CancellationToken cancellationToken)
    {
        if (context.JsonTypeInfo.Type == typeof(RegisterRequest) && schema.Properties is { } properties)
        {
            ((OpenApiSchema)properties["email"]).Format = "email";
            ((OpenApiSchema)properties["password"]).MinLength = identityOptions.Value.Password.RequiredLength;
        }
        return Task.CompletedTask;
    }
}
