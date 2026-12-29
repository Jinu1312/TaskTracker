namespace TaskTracker.Controllers.Health;

using Microsoft.AspNetCore.Mvc;
using TaskTracker.Data;

[ApiController]
[Route("[controller]")]
public class HealthController(MongoDbContext context) : ControllerBase
{

    public async Task<IActionResult> Get(CancellationToken ct)
    {
        try
        {
            await context.PingAsync(ct);
             return Ok(new { status = "ok", database = "connected" });
        }
        catch (Exception ex)
        {
            return StatusCode(503, new { status = "Unhealthy", error = ex.Message });
        }
    }
}
