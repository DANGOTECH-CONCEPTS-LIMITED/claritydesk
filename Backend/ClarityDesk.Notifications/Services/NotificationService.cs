using ClarityDesk.Notifications.Data;
using ClarityDesk.Notifications.Dtos;
using ClarityDesk.Notifications.Models;
using FirebaseAdmin.Messaging;
using Microsoft.EntityFrameworkCore;

namespace ClarityDesk.Notifications.Services;

public class NotificationService
{
    private readonly AppDbContext _dbContext;

    public NotificationService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task SaveOrUpdateTokenAsync(SaveTokenRequest request)
    {
        var existing = await _dbContext.PushSubscriptions
            .FirstOrDefaultAsync(x => x.Token == request.Token);

        if (existing == null)
        {
            existing = new PushSubscription
            {
                Token = request.Token,
                Platform = request.Platform,
                SubscribePosts = request.SubscribePosts,
                SubscribeRepositories = request.SubscribeRepositories,
                SubscribeDailyTips = request.SubscribeDailyTips,
                IsActive = true,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _dbContext.PushSubscriptions.Add(existing);
        }
        else
        {
            existing.Platform = request.Platform;
            existing.SubscribePosts = request.SubscribePosts;
            existing.SubscribeRepositories = request.SubscribeRepositories;
            existing.SubscribeDailyTips = request.SubscribeDailyTips;
            existing.IsActive = true;
            existing.UpdatedAt = DateTime.UtcNow;
        }

        await _dbContext.SaveChangesAsync();
    }

    public async Task<int> SendPublishNotificationAsync(PublishEventRequest request)
    {
        var subscriptions = await _dbContext.PushSubscriptions
            .Where(x => x.IsActive)
            .ToListAsync();

        subscriptions = request.Type switch
        {
            "post" => subscriptions.Where(x => x.SubscribePosts).ToList(),
            "repository" => subscriptions.Where(x => x.SubscribeRepositories).ToList(),
            "daily_tip" => subscriptions.Where(x => x.SubscribeDailyTips).ToList(),
            _ => new List<PushSubscription>()
        };

        if (!subscriptions.Any())
            return 0;

        var tokens = subscriptions
            .Select(x => x.Token)
            .Distinct()
            .ToList();

        var successCount = 0;

        foreach (var batch in tokens.Chunk(500))
        {
            var messages = batch.Select(token => new Message
            {
                Token = token,
                Notification = new Notification
                {
                    Title = request.Title,
                    Body = string.IsNullOrWhiteSpace(request.Excerpt)
                        ? $"New {request.Type.Replace("_", " ")} published"
                        : request.Excerpt
                },
                Data = new Dictionary<string, string>
                {
                    ["type"] = request.Type,
                    ["postId"] = request.PostId.ToString(),
                    ["slug"] = request.Slug,
                    ["url"] = request.Url
                },
                Webpush = new WebpushConfig
                {
                    FcmOptions = new WebpushFcmOptions
                    {
                        Link = request.Url
                    }
                }
            }).ToList();

            var response = await FirebaseMessaging.DefaultInstance.SendEachAsync(messages);

            for (int i = 0; i < response.Responses.Count; i++)
            {
                var result = response.Responses[i];
                var token = batch.ElementAt(i);

                if (result.IsSuccess)
                {
                    successCount++;
                }
                else
                {
                    var subscription = await _dbContext.PushSubscriptions
                        .FirstOrDefaultAsync(x => x.Token == token);

                    if (subscription != null)
                    {
                        subscription.IsActive = false;
                        subscription.UpdatedAt = DateTime.UtcNow;
                    }
                }
            }

            await _dbContext.SaveChangesAsync();
        }

        return successCount;
    }
}