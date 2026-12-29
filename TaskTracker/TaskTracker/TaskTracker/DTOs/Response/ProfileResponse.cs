namespace TaskTracker.DTOs.Response;

/// <param name="Name">Null until the user has saved a name.</param>
public record ProfileResponse(string? Name);
