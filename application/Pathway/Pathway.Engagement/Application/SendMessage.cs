using Pathway.Engagement.Domain;
using Pathway.Engagement.Persistence;

namespace Pathway.Engagement.Application;

public record SendMessageCommand(Guid SenderId, Guid RecipientId, string Body);

public class SendMessageUseCase(EngagementDbContext db)
{
    public async Task<Message> ExecuteAsync(SendMessageCommand cmd, CancellationToken ct)
    {
        if (cmd.SenderId == cmd.RecipientId)
            throw new ArgumentException("Sender and recipient cannot be the same user.");

        if (string.IsNullOrWhiteSpace(cmd.Body))
            throw new ArgumentException("Message body cannot be empty.");

        var message = new Message
        {
            SenderId = cmd.SenderId,
            RecipientId = cmd.RecipientId,
            Body = cmd.Body.Trim()
        };

        db.Messages.Add(message);
        await db.SaveChangesAsync(ct);
        return message;
    }
}
