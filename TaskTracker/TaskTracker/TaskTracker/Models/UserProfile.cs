using MongoDB.Bson.Serialization.Attributes;

namespace TaskTracker.Models;

public class UserProfile
{
    // The identity provider's subject, so each account has exactly one profile
    [BsonId]
    public string UserId { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;

    public DateTime UpdatedAt { get; set; }
}
