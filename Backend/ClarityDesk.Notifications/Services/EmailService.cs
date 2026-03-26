using ClarityDesk.Notifications.Dtos;
using ClarityDesk.Notifications.Settings;
using Microsoft.Extensions.Options;
using System.Net;
using System.Net.Mail;

namespace ClarityDesk.Notifications.Services;

public class EmailService
{
    private readonly EmailSettings _emailSettings;

    public EmailService(IOptions<EmailSettings> emailSettings)
    {
        _emailSettings = emailSettings.Value;
    }

    public async Task SendAsync(SendEmailRequest request)
    {
        using var message = new MailMessage
        {
            From = new MailAddress(_emailSettings.FromAddress, _emailSettings.FromName),
            Subject = request.Subject,
            Body = request.Body,
            IsBodyHtml = request.IsHtml
        };

        message.To.Add(request.To);

        using var smtpClient = new SmtpClient(_emailSettings.Host, _emailSettings.Port)
        {
            EnableSsl = _emailSettings.EnableSsl,
            Credentials = new NetworkCredential(_emailSettings.Username, _emailSettings.Password)
        };

        await smtpClient.SendMailAsync(message);
    }
}
