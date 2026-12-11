using Microsoft.EntityFrameworkCore;
using System.Net.Http.Json;
using Microsoft.Extensions.DependencyInjection;

namespace Vrtx.Api.Tests;

public class LodgesLimitTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private record Dto(Guid Id, string Name, DateTimeOffset CreatedAt);
    private record Slice(List<Dto> Items, Guid? NextCursor);

    [Fact]
    public async Task LimitAbove100_IsClamped()
    {
        var client = factory.CreateClient(); // starts host + migrations
        using (var scope = factory.Services.CreateScope())
            await scope.ServiceProvider.GetRequiredService<AppDb>().Database
                .ExecuteSqlRawAsync("INSERT INTO lodge (name) SELECT 'L' || g FROM generate_series(1,101) g");

        var s = (await client.GetFromJsonAsync<Slice>("/lodges?limit=500"))!;
        Assert.Equal(100, s.Items.Count);
        Assert.NotNull(s.NextCursor);
    }
}
