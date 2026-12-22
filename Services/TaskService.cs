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
    }
}