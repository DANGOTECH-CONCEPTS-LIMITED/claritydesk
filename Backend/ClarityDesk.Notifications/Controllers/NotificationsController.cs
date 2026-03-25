using ClarityDesk.Notifications.Dtos;
using ClarityDesk.Notifications.Services;
using Microsoft.AspNetCore.Mvc;

namespace ClarityDesk.Notifications.Controllers;

[ApiController]
[Route("api/notifications")]
public class NotificationsController : ControllerBase
{
    private readonly NotificationService _notificationService;
    private readonly IConfiguration _configuration;

    public NotificationsController(
        NotificationService notificationService,
        IConfiguration configuration)
    {
        _notificationService = notificationService;
        _configuration = configuration;
    }

    [HttpPost("subscribe")]
    public async Task<IActionResult> Subscribe([FromBody] SaveTokenRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Token))
            return BadRequest(new { message = "Token is required" });

        await _notificationService.SaveOrUpdateTokenAsync(request);

        return Ok(new { message = "Subscription saved successfully" });
    }

    [HttpPost("publish")]
    public async Task<IActionResult> Publish([FromBody] PublishEventRequest request)
    {
        var secret = _configuration["WordPress:PublishSecret"];

        if (string.IsNullOrWhiteSpace(request.Secret) || request.Secret != secret)
            return Unauthorized(new { message = "Invalid secret" });

        var sent = await _notificationService.SendPublishNotificationAsync(request);

        return Ok(new
        {
            message = "Notification processed",
            sentCount = sent
        });
    }

    [HttpGet("health")]
    public IActionResult Health()
    {
        return Ok(new
        {
            message = "Notification API is running"
        });
    }
}