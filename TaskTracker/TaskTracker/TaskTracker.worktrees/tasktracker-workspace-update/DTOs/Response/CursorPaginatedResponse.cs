namespace TaskTracker.DTOs.Response;

public record CursorPaginatedResponse<T>(
    int PageSize,
    bool HasNextPage,
    string? NextCursor,
    IReadOnlyList<T> Items);
