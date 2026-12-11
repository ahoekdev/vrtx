namespace Vrtx.Api.Lodges;

public record LodgeSlice(IReadOnlyList<LodgeDto> Items, Guid? NextCursor);
