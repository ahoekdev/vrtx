using Microsoft.EntityFrameworkCore;

namespace Vrtx.Api.Lodges;

public record LodgeDto(Guid Id, string Name, DateTimeOffset CreatedAt);
public record LodgeSlice(IReadOnlyList<LodgeDto> Items, Guid? NextCursor);

public static class LodgeEndpoints
{
    public static IEndpointRouteBuilder MapLodges(this IEndpointRouteBuilder app)
    {
        app.MapGet("/lodges", async (AppDb db, Guid? cursor, int? limit, CancellationToken ct) =>
        {
            var take = limit ?? 20;
            if (take <= 0) return Results.BadRequest();
            take = Math.Min(take, 100);

            var q = db.Lodges.AsNoTracking();
            if (cursor is { } c) q = q.Where(l => l.Id.CompareTo(c) < 0);

            var rows = await q.OrderByDescending(l => l.Id).Take(take + 1)
                .Select(l => new LodgeDto(l.Id, l.Name, l.CreatedAt)).ToListAsync(ct);

            var items = rows.Take(take).ToList();
            return Results.Ok(new LodgeSlice(items, rows.Count > take ? items[^1].Id : null));
        });
        return app;
    }
}
