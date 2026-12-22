using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;

namespace TaskTracker.Middleware;

public class GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext context, Exception exception, CancellationToken ct)
    {
        logger.LogError(exception, "Request failed: {Path}", context.Request.Path);

        var (status, title) = exception switch
        {
            TimeoutException or MongoConnectionException =>
                (StatusCodes.Status503ServiceUnavailable, "Database is unavailable."),
            _ => (StatusCodes.Status500InternalServerError, "Something went wrong.")
        };

        context.Response.StatusCode = status;
        await context.Response.WriteAsJsonAsync(new ProblemDetails { Status = status, Title = title }, ct);
        return true;
    }
}