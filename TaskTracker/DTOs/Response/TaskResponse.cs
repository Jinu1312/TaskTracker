using TaskTracker.Models;
using TaskTracker.Enums;

namespace TaskTracker.DTOs.Response;

public record TaskResponse(
    string Id,
    string Description,
    TaskState Status,
    TaskPriority Priority,
    DateTime? DueDate,
    DateTime CreatedAt,
    DateTime UpdatedAt)
{
    public static TaskResponse From(TaskItem task) =>
        new(task.Id!, task.Description, task.Status, task.Priority, task.DueDate, task.CreatedAt, task.UpdatedAt);
}