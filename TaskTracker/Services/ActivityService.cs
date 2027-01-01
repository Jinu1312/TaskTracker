using MongoDB.Driver;
using TaskTracker.Data;
using TaskTracker.Models;

namespace TaskTracker.Services;

public class ActivityService(MongoDbContext context)
{
    public Task LogAsync(string userId, string taskId, string action, string? details, CancellationToken ct)
    {
        return context.Activities.InsertOneAsync(new TaskActivity
        {
            UserId = userId,
            TaskId = taskId,
            Action = action,
            Details = details,
            At = DateTime.UtcNow
        }, cancellationToken: ct);
    }

    public Task<List<TaskActivity>> GetAsync(string userId, string taskId, CancellationToken ct)
    {
        return context.Activities.Find(a => a.TaskId == taskId && a.UserId == userId)
           .SortByDescending(a => a.At)
           .Limit(50)
           .ToListAsync(ct);
    }

}