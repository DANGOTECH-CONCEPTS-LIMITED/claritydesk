namespace ClarityDesk.Notifications.Models;

public class PushSubscription
{
    public int Id { get; set; }
    public string Token { get; set; } = string.Empty;
    public string Platform { get; set; } = "web";

    public bool SubscribePosts { get; set; } = true;
    public bool SubscribeRepositories { get; set; } = true;
    public bool SubscribeDailyTips { get; set; } = true;

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}