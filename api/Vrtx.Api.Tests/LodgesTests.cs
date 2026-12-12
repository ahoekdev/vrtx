using System.Net;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Vrtx.Api.Lodges;

namespace Vrtx.Api.Tests;

public class LodgesTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private record Dto(Guid Id, string Name, DateTimeOffset CreatedAt);
    private record Slice(List<Dto> Items, Guid? NextCursor);

    private async Task SeedAsync()
    {
        using var scope = factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDb>();
        // The tests in this class share one database (IClassFixture); start each from an empty table.
        await db.Lodges.ExecuteDeleteAsync();
        // One save per row: EF does not keep insert order within a batch, and uuidv7 ids follow insert order.
        foreach (var name in new[] { "Alpine Lodge", "Glacier Lodge", "Summit Lodge" })
        {
            db.Lodges.Add(new Lodge { Name = name });
            await db.SaveChangesAsync();
        }
    }

    private async Task<Slice> GetSlice(string url)
    {
        var res = await factory.CreateClient().GetAsync(url);
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        return (await res.Content.ReadFromJsonAsync<Slice>())!;
    }

    [Fact]
    public async Task Default_ReturnsSeededNewestFirst()
    {
        await SeedAsync();
        var s = await GetSlice("/lodges");
        Assert.Equal(["Summit Lodge", "Glacier Lodge", "Alpine Lodge"], s.Items.Select(i => i.Name));
        Assert.Null(s.NextCursor);
    }

    [Fact]
    public async Task Limit2_ThenCursor_ReturnsRest()
    {
        await SeedAsync();
        var first = await GetSlice("/lodges?limit=2");
        Assert.Equal(["Summit Lodge", "Glacier Lodge"], first.Items.Select(i => i.Name));
        Assert.Equal(first.Items[1].Id, first.NextCursor);

        var second = await GetSlice($"/lodges?limit=2&cursor={first.NextCursor}");
        Assert.Equal(["Alpine Lodge"], second.Items.Select(i => i.Name));
        Assert.Null(second.NextCursor);
    }

    [Theory]
    [InlineData("/lodges?limit=0")]
    [InlineData("/lodges?limit=-1")]
    [InlineData("/lodges?cursor=abc")]
    public async Task BadInput_Returns400(string url)
    {
        var res = await factory.CreateClient().GetAsync(url);
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }
}
