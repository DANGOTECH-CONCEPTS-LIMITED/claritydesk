namespace ClarityDesk.Notifications.Dtos;

public class SaveTokenRequest
{
    public string Token { get; set; } = string.Empty;
    public string Platform { get; set; } = "web";

    public bool SubscribePosts { get; set; } = true;
    public bool SubscribeRepositories { get; set; } = true;
    public bool SubscribeDailyTips { get; set; } = true;
}