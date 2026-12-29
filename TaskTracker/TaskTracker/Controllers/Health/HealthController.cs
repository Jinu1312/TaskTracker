using Microsoft.AspNetCore.Mvc;
using TaskTracker.Data;

namespace TaskTracker.Controllers;

[ApiController]
[Route("health")]
public class HealthController(MongoDbContext context, ILogger<HealthController> logger) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken ct)
    {
        try
        {
            await context.PingAsync(ct);
            return Ok(new { status = "ok", database = "connected" });
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Database ping failed");
            return StatusCode(503, new { status = "Unhealthy" });
        }
    }
}