using MongoDB.Bson;
using MongoDB.Driver;
using TaskTracker.Data;
using TaskTracker.DTOs.Request;
using TaskTracker.DTOs.Response;
using TaskTracker.Models;

namespace TaskTracker.Services
{
    public class TaskService(MongoDbContext context)
    {
        public async Task<TaskResponse> CreateAsync(CreateTaskRequest request, CancellationToken cancellationToken)
        {
            var now = DateTime.Now;

            var task = new TaskItem
            {
                Description = request.Description,
                Status = TaskState.Todo,
                CreatedAt = now,
                UpdatedAt = now
            };

            await context.Tasks.InsertOneAsync(task, cancellationToken: cancellationToken);

            return TaskResponse.From(task);
        }

        public async Task<List<TaskResponse>?> GetAllAsync(string? status, CancellationToken cancellationToken)
        {
            var f = Builders<TaskItem>.Filter;

            FilterDefinition<TaskItem>? filter = status?.ToLowerInvariant() switch
            {
                null => f.Empty,
                "todo" => f.Eq(t => t.Status, TaskState.Todo),
                "in-progress" => f.Eq(t => t.Status, TaskState.InProgress),
                "done" => f.Eq(t => t.Status, TaskState.Done),
                "not-done" => f.Ne(t => t.Status, TaskState.Done),
                _ => null
            };

            if (filter is null)
            {
                return null;
            }

            var tasks = await context.Tasks.Find(filter).SortBy(t => t.CreatedAt).ToListAsync(cancellationToken);
            return tasks.Select(TaskResponse.From).ToList();
        }

        public async Task<TaskResponse?> GetByIdAsync(string id, CancellationToken cancellationToken)
        {
            if (!ObjectId.TryParse(id, out _))
            {
                return null;
            }

            var task = await context.Tasks.Find(t => t.Id == id).FirstOrDefaultAsync(cancellationToken);
            return task is null ? null : TaskResponse.From(task);
        }

        public async Task<TaskResponse?> UpdateAsync(string id, UpdateTaskRequest request, CancellationToken ct)
        {
            if (!ObjectId.TryParse(id, out _))
            {
                return null;
            }

            var update = Builders<TaskItem>.Update
                .Set(t => t.Description, request.Description.Trim())
                .Set(t => t.UpdatedAt, DateTime.UtcNow);

            var options = new FindOneAndUpdateOptions<TaskItem>
            {
                ReturnDocument = ReturnDocument.After
            };

            var task = await context.Tasks.FindOneAndUpdateAsync<TaskItem>(t => t.Id == id, update, options, ct);
            return task is null ? null : TaskResponse.From(task);
        }

        public async Task<bool> DeleteAsync(string id, CancellationToken cancellationToken)
        {
            if (!ObjectId.TryParse(id, out _))
            {
                return false;
            }

            var result = await context.Tasks.DeleteOneAsync(t => t.Id == id, cancellationToken);
            return result.DeletedCount > 0;
        }

        public async Task<TaskResponse?> UpdateStatusAsync(string id, TaskState status, CancellationToken cancellationToken)
        {
            if (!ObjectId.TryParse(id, out _)) return null;

            var update = Builders<TaskItem>.Update
                .Set(t => t.Status, status)
                .Set(t => t.UpdatedAt, DateTime.UtcNow);

            var options = new FindOneAndUpdateOptions<TaskItem>
            {
                ReturnDocument = ReturnDocument.After
            };

            var task = await context.Tasks.FindOneAndUpdateAsync<TaskItem>(t => t.Id == id, update, options, cancellationToken);
            return task is null ? null : TaskResponse.From(task);
        }
    }
}