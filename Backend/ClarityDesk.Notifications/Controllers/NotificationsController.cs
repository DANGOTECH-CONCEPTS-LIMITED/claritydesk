using ClarityDesk.Notifications.Dtos;
using ClarityDesk.Notifications.Services;
using Microsoft.AspNetCore.Mvc;

namespace ClarityDesk.Notifications.Controllers;

[ApiController]
[Route("api/notifications")]
public class NotificationsController : ControllerBase
{
    private readonly NotificationService _notificationService;
    private readonly EmailService _emailService;
    private readonly IConfiguration _configuration;

    public NotificationsController(
        NotificationService notificationService,
        EmailService emailService,
        IConfiguration configuration)
    {
        _notificationService = notificationService;
        _emailService = emailService;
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

    [HttpPost("send-email")]
    public async Task<IActionResult> SendEmail([FromBody] SendEmailRequest request)
    {
        var apiKey = _configuration["Email:ApiKey"];

        if (string.IsNullOrWhiteSpace(request.ApiKey) || request.ApiKey != apiKey)
            return Unauthorized(new { message = "Invalid API key" });

        if (string.IsNullOrWhiteSpace(request.To))
            return BadRequest(new { message = "Recipient email is required" });

        if (string.IsNullOrWhiteSpace(request.Subject))
            return BadRequest(new { message = "Subject is required" });

        if (string.IsNullOrWhiteSpace(request.Body))
            return BadRequest(new { message = "Body is required" });

        await _emailService.SendAsync(request);

        return Ok(new { message = "Email sent successfully" });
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