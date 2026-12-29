using MongoDB.Driver;
using TaskTracker.Data;
using TaskTracker.DTOs.Request;
using TaskTracker.DTOs.Response;
using TaskTracker.Models;

namespace TaskTracker.Services;

public class ProfileService(MongoDbContext context)
{
    public async Task<ProfileResponse> GetAsync(string userId, CancellationToken cancellationToken)
    {
        var profile = await context.Users.Find(u => u.UserId == userId).FirstOrDefaultAsync(cancellationToken);
        return new ProfileResponse(profile?.Name);
    }

    public async Task<ProfileResponse> UpdateAsync(string userId, UpdateProfileRequest request, CancellationToken cancellationToken)
    {
        var name = request.Name.Trim();
        var update = Builders<UserProfile>.Update
            .Set(u => u.Name, name)
            .Set(u => u.UpdatedAt, DateTime.UtcNow);

        await context.Users.UpdateOneAsync(
            u => u.UserId == userId, update, new UpdateOptions { IsUpsert = true }, cancellationToken);

        return new ProfileResponse(name);
    }
}
