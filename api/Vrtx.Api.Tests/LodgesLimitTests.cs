using System.Net.Http.Json;
using Microsoft.Extensions.DependencyInjection;
using Vrtx.Api.Lodges;

namespace Vrtx.Api.Tests;

public class LodgesLimitTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private record Dto(Guid Id, string Name, DateTimeOffset CreatedAt);
    private record Slice(List<Dto> Items, Guid? NextCursor);

    [Fact]
    public async Task LimitAbove100_IsClamped()
    {
        var client = factory.CreateClient();
        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDb>();
            db.Lodges.AddRange(Enumerable.Range(1, 101).Select(i => new Lodge { Name = $"L{i}" }));
            await db.SaveChangesAsync();
        }

        var s = (await client.GetFromJsonAsync<Slice>("/lodges?limit=500"))!;
        Assert.Equal(100, s.Items.Count);
        Assert.NotNull(s.NextCursor);
    }
}
