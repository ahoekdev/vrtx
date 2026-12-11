using System.Net;
using System.Net.Http.Json;

namespace Vrtx.Api.Tests;

public class LodgesTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private record Dto(Guid Id, string Name, DateTimeOffset CreatedAt);
    private record Slice(List<Dto> Items, Guid? NextCursor);

    private async Task<Slice> GetSlice(string url)
    {
        var res = await factory.CreateClient().GetAsync(url);
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        return (await res.Content.ReadFromJsonAsync<Slice>())!;
    }

    [Fact]
    public async Task Default_ReturnsSeededNewestFirst()
    {
        var s = await GetSlice("/lodges");
        Assert.Equal(["Summit Lodge", "Glacier Lodge", "Alpine Lodge"], s.Items.Select(i => i.Name));
        Assert.Null(s.NextCursor);
    }

    [Fact]
    public async Task Limit2_ThenCursor_ReturnsRest()
    {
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
