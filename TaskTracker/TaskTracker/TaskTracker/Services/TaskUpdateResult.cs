using TaskTracker.DTOs.Response;

namespace TaskTracker.Services;

public record TaskUpdateResult(TaskResponse? Task, bool IsStatusLocked)
{
    public static readonly TaskUpdateResult NotFound = new(null, false);
    public static readonly TaskUpdateResult StatusLocked = new(null, true);

    public static TaskUpdateResult Updated(TaskResponse task) => new(task, false);
}
