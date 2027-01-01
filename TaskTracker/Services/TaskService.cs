using MongoDB.Bson;
using MongoDB.Driver;
using System.Text;
using System.Text.RegularExpressions;
using TaskTracker.Data;
using TaskTracker.DTOs.Request;
using TaskTracker.DTOs.Response;
using TaskTracker.Enums;
using TaskTracker.Models;

namespace TaskTracker.Services
{
    public class TaskService(MongoDbContext context, ActivityService activity)
    {
        public async Task<TaskResponse> CreateAsync(string userId, CreateTaskRequest request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;

            var task = new TaskItem
            {
                OwnerId = userId,
                Description = request.Description.Trim(),
                Status = request.Status,
                CreatedAt = now,
                UpdatedAt = now,
                Priority = request.Priority,
                DueDate = request.DueDate?.ToUniversalTime(),
            };

            await context.Tasks.InsertOneAsync(task, cancellationToken: cancellationToken);

            // Log the creation of the task in the activity collection
            await activity.LogAsync(userId, task.Id!, "created", task.Description, cancellationToken);

            return TaskResponse.From(task);
        }

        public async Task<List<TaskResponse>?> GetAllAsync(string userId, string? status, TaskPriority? priority, bool overdue, CancellationToken cancellationToken)
        {
            var f = Builders<TaskItem>.Filter;

            FilterDefinition<TaskItem>? statusFilter = status?.ToLowerInvariant() switch
            {
                null => f.Empty,
                "todo" => f.Eq(t => t.Status, TaskState.Todo),
                "in-progress" => f.Eq(t => t.Status, TaskState.InProgress),
                "done" => f.Eq(t => t.Status, TaskState.Done),
                "not-done" => f.Ne(t => t.Status, TaskState.Done),
                _ => null
            };

            if (statusFilter is null)
            {
                return null;
            }

            var filter = f.Eq(t => t.OwnerId, userId) & statusFilter;

            if (priority is not null) filter &= f.Eq(t => t.Priority, priority.Value);
            if (overdue) filter &= f.Lt(t => t.DueDate, DateTime.UtcNow) & f.Ne(t => t.Status, TaskState.Done);

            var tasks = await context.Tasks.Find(filter).SortBy(t => t.CreatedAt).ToListAsync(cancellationToken);
            return tasks.Select(TaskResponse.From).ToList();
        }

        public async Task<TaskResponse?> GetByIdAsync(string userId, string id, CancellationToken cancellationToken)
        {
            if (!ObjectId.TryParse(id, out _))
            {
                return null;
            }

            var task = await context.Tasks.Find(Owned(userId, id)).FirstOrDefaultAsync(cancellationToken);
            return task is null ? null : TaskResponse.From(task);
        }

        public async Task<TaskUpdateResult> UpdateAsync(string userId, string id, UpdateTaskRequest request, CancellationToken cancellationToken)
        {
            var update = Builders<TaskItem>.Update
                .Set(t => t.Description, request.Description.Trim())
                .Set(t => t.Priority, request.Priority)
                .Set(t => t.DueDate, request.DueDate?.ToUniversalTime())
                .Set(t => t.UpdatedAt, DateTime.UtcNow);

            if (request.Status is { } status)
            {
                update = update.Set(t => t.Status, status);
            }

            return await FindAndUpdateAsync(userId, id, update, request.Status, cancellationToken);
        }

        public async Task<TaskUpdateResult> UpdateStatusAsync(string userId, string id, TaskState status, CancellationToken cancellationToken)
        {
            var update = Builders<TaskItem>.Update
                .Set(t => t.Status, status)
                .Set(t => t.UpdatedAt, DateTime.UtcNow);

            var task = await FindAndUpdateAsync(userId, id, update, status, cancellationToken);
            if (task is not null)
                await activity.LogAsync(userId, id, "status changed", status.ToString(), cancellationToken);
            return task;
        }

        public async Task<bool> DeleteAsync(string userId, string id, CancellationToken cancellationToken)
        {
            if (!ObjectId.TryParse(id, out _))
            {
                return false;
            }

            var result = await context.Tasks.DeleteOneAsync(Owned(userId, id), cancellationToken);
            return result.DeletedCount > 0;
        }

        public async Task<CursorPaginatedResponse<TaskResponse>?> GetAllByCursorAsync(
            string userId,
            string? cursor,
            int pageSize,
            CancellationToken cancellationToken)
        {
            var filters = Builders<TaskItem>.Filter;
            var filter = filters.Eq(t => t.OwnerId, userId);

            if (!string.IsNullOrWhiteSpace(cursor))
            {
                var position = DecodeCursor(cursor);
                if (position is null)
                {
                    return null;
                }

                var (createdAt, id) = position.Value;
                filter &= filters.Or(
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

        // Matches a task only if it belongs to this user
        private static FilterDefinition<TaskItem> Owned(string userId, string id) =>
            Builders<TaskItem>.Filter.Where(t => t.Id == id && t.OwnerId == userId);

        private async Task<TaskUpdateResult> FindAndUpdateAsync(
            string userId,
            string id,
            UpdateDefinition<TaskItem> update,
            TaskState? newStatus,
            CancellationToken cancellationToken)
        {
            if (!ObjectId.TryParse(id, out _))
            {
                return TaskUpdateResult.NotFound;
            }

            // The Done lock is part of the write's own filter, so a task completed by
            // another request a moment earlier still can't be reopened.
            var reopens = newStatus is not null and not TaskState.Done;
            var filter = reopens
                ? Owned(userId, id) & Builders<TaskItem>.Filter.Ne(t => t.Status, TaskState.Done)
                : Owned(userId, id);

            var options = new FindOneAndUpdateOptions<TaskItem>
            {
                ReturnDocument = ReturnDocument.After
            };

            var task = await context.Tasks.FindOneAndUpdateAsync<TaskItem>(
                filter, update, options, cancellationToken);

            if (task is not null)
            {
                return TaskUpdateResult.Updated(TaskResponse.From(task));
            }

            var isLocked = reopens && await context.Tasks.Find(Owned(userId, id)).AnyAsync(cancellationToken);
            return isLocked ? TaskUpdateResult.StatusLocked : TaskUpdateResult.NotFound;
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
            catch (FormatException)
            {
                return null;
            }
        }

        public async Task<TaskStatsResponse> GetStatsAsync(string userId, CancellationToken ct)
        {
            var f = Builders<TaskItem>.Filter;
            var mine = f.Eq(t => t.OwnerId, userId);

            // MongoDB groups and counts, so the tasks aren't loaded into your app
            var groups = await context.Tasks.Aggregate()
                .Match(mine)
                .Group(t => t.Status, g => new { Status = g.Key, Count = g.Count() })
                .ToListAsync(ct);

            long CountOf(TaskState status) => groups.FirstOrDefault(g => g.Status == status)?.Count ?? 0;

            var overdue = await context.Tasks.CountDocumentsAsync(
                mine & f.Lt(t => t.DueDate, DateTime.UtcNow) & f.Ne(t => t.Status, TaskState.Done),
                cancellationToken: ct);

            return new TaskStatsResponse(
                CountOf(TaskState.Todo), CountOf(TaskState.InProgress), CountOf(TaskState.Done), overdue);
        }

        public async Task<List<TaskResponse>> SearchAsync(string userId, string term, CancellationToken ct)
        {
            var f = Builders<TaskItem>.Filter;

            // Escape, so characters like . or * are treated as plain text
            var pattern = Regex.Escape(term.Trim());

            var filter = f.Eq(t => t.OwnerId, userId)
                & f.Regex(t => t.Description, new BsonRegularExpression(pattern, "i"));

            var tasks = await context.Tasks.Find(filter)
                .SortByDescending(t => t.CreatedAt)
                .Limit(50)
                .ToListAsync(ct);

            return tasks.Select(TaskResponse.From).ToList();
        }
    }
}