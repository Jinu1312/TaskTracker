using MongoDB.Bson;
using MongoDB.Driver;
using System.Text;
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

        public async Task<CursorPaginatedResponse<TaskResponse>?> GetAllByCursorAsync(
            string? cursor,
            int pageSize,
            CancellationToken cancellationToken)
        {
            var filters = Builders<TaskItem>.Filter;
            var filter = filters.Empty;

            (DateTime CreatedAt, ObjectId Id)? cursorPosition = null;
            if (!string.IsNullOrWhiteSpace(cursor))
            {
                cursorPosition = DecodeCursor(cursor);
                if (cursorPosition is null)
                {
                    return null;
                }

                var (createdAt, id) = cursorPosition.Value;
                filter = filters.Or(
                    filters.Gt(t => t.CreatedAt, createdAt),
                    filters.And(
                        filters.Eq(t => t.CreatedAt, createdAt),
                        filters.Gt("_id", id)));
            }

            var tasks = await context.Tasks.Find(filter)
                .SortBy(t => t.CreatedAt)
                .ThenBy(t => t.Id)
                .Limit(pageSize + 1)
                .ToListAsync(cancellationToken);

            var hasNextPage = tasks.Count > pageSize;
            var pageTasks = tasks.Take(pageSize).ToList();
            string? nextCursor = null;

            if (hasNextPage && pageTasks.Count > 0)
            {
                var lastTask = pageTasks[^1];
                nextCursor = EncodeCursor(lastTask.CreatedAt, lastTask.Id);
            }

            return new CursorPaginatedResponse<TaskResponse>(
                PageSize: pageSize,
                HasNextPage: hasNextPage,
                NextCursor: nextCursor,
                Items: pageTasks.Select(TaskResponse.From).ToList());
        }

        private static string EncodeCursor(DateTime createdAt, string? id)
        {
            if (!ObjectId.TryParse(id, out _))
            {
                throw new InvalidOperationException("Task cursor could not be created because the task ID is invalid.");
            }

            var payload = $"{createdAt.ToUniversalTime().Ticks}|{id}";
            return Convert.ToBase64String(Encoding.UTF8.GetBytes(payload))
                .TrimEnd('=')
                .Replace('+', '-')
                .Replace('/', '_');
        }

        private static (DateTime CreatedAt, ObjectId Id)? DecodeCursor(string cursor)
        {
            try
            {
                var base64 = cursor.Replace('-', '+').Replace('_', '/');
                base64 = base64.PadRight(base64.Length + ((4 - base64.Length % 4) % 4), '=');
                var payload = Encoding.UTF8.GetString(Convert.FromBase64String(base64));
                var parts = payload.Split('|', 2);

                if (parts.Length != 2 ||
                    !long.TryParse(parts[0], out var ticks) ||
                    ticks < DateTime.MinValue.Ticks ||
                    ticks > DateTime.MaxValue.Ticks ||
                    !ObjectId.TryParse(parts[1], out var id))
                {
                    return null;
                }

                return (new DateTime(ticks, DateTimeKind.Utc), id);
            }
            catch
            {
                return null;
            }
        }
    }
}
