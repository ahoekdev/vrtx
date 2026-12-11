namespace Vrtx.Api.Lodges;

public class Lodge
{
    public Guid Id { get; set; }
    public string Name { get; set; } = "";
    public DateTimeOffset CreatedAt { get; set; }
}
