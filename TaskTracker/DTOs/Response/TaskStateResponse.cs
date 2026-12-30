namespace TaskTracker.DTOs.Response;

public record TaskStatsResponse(long Todo, long InProgress, long Done, long Overdue);