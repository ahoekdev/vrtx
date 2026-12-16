using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace Vrtx.Api.Lodges;

public static class LodgeEndpoints
{
    public static IEndpointRouteBuilder MapLodges(this IEndpointRouteBuilder app)
    {
        // The tag groups these endpoints in the spec; Orval generates one client file per tag.
        var lodges = app.MapGroup("/lodges").WithTags("Lodges");
        lodges.MapGet("", async Task<Results<Ok<LodgeSlice>, BadRequest>> (AppDb db, Guid? cursor, int? limit, CancellationToken ct) =>
        {
            var take = limit ?? 20;
            if (take <= 0)
            {
                return TypedResults.BadRequest();
            }

            take = Math.Min(take, 100);

            var q = db.Lodges.AsNoTracking();
            if (cursor is { } c)
            {
                q = q.Where(l => l.Id.CompareTo(c) < 0);
            }

            var rows = await q.OrderByDescending(l => l.Id).Take(take + 1)
                .Select(l => new LodgeDto(l.Id, l.Name, l.CreatedAt)).ToListAsync(ct);

            var items = rows.Take(take).ToList();
            return TypedResults.Ok(new LodgeSlice(items, rows.Count > take ? items[^1].Id : null));
        });
        return app;
    }
}
