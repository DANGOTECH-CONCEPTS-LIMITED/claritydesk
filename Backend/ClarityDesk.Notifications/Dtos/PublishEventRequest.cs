namespace ClarityDesk.Notifications.Dtos;

public class PublishEventRequest
{
    public string Secret { get; set; } = string.Empty;

    public string Type { get; set; } = string.Empty; // post, repository, daily_tip
    public int PostId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string Excerpt { get; set; } = string.Empty;
    public string Url { get; set; } = string.Empty;
}