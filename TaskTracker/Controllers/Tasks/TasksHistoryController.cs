using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskTracker.Models;
using TaskTracker.Services;

namespace TaskTracker.Controllers;

[ApiController]
[Authorize]
[Route("api/tasks/{taskId}/history")]
public class TaskHistoryController(ActivityService service) : ControllerBase
{
    private string UserId => User.FindFirst("sub")!.Value;

    [HttpGet]
    public async Task<ActionResult<List<TaskActivity>>> Get(string taskId, CancellationToken ct) =>
        Ok(await service.GetAsync(UserId, taskId, ct));
}