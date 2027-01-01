using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskTracker.DTOs.Request;
using TaskTracker.DTOs.Response;
using TaskTracker.Enums;
using TaskTracker.Services;

namespace TaskTracker.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TasksController(TaskService service) : ControllerBase
    {
        private string UserId => User.FindFirst("sub")!.Value;

        [HttpPost]
        public async Task<ActionResult<TaskResponse>> Create(CreateTaskRequest request, CancellationToken cancellationToken)
        {
            var response = await service.CreateAsync(UserId, request, cancellationToken);
            return StatusCode(StatusCodes.Status201Created, response);
        }

        [HttpGet]
        public async Task<ActionResult<List<TaskResponse>>> GetAll([FromQuery] string? status, [FromQuery] TaskPriority? priority, [FromQuery] bool overdue, CancellationToken cancellationToken)
        {
            var tasks = await service.GetAllAsync(UserId, status, priority, overdue, cancellationToken);
            return tasks is null
            ? BadRequest(new { message = "Use todo, in-progress, done or not-done." })
            : Ok(tasks);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<TaskResponse>> GetById(string id, CancellationToken cancellationToken)
        {
            var task = await service.GetByIdAsync(UserId, id, cancellationToken);
            return task is null ? NotFound() : Ok(task);
        }

        [HttpPut("{id}")]
        [ProducesResponseType<TaskResponse>(StatusCodes.Status200OK)]
        [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
        [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
        public async Task<ActionResult<TaskResponse>> Update(string id, UpdateTaskRequest request, CancellationToken ct)
        {
            return ToActionResult(await service.UpdateAsync(UserId, id, request, ct));
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete(string id, CancellationToken ct)
        {
            var deleted = await service.DeleteAsync(UserId, id, ct);
            return deleted ? Ok() : NotFound();
        }

        [HttpPatch("{id}/status")]
        [ProducesResponseType<TaskResponse>(StatusCodes.Status200OK)]
        [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
        [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
        public async Task<ActionResult<TaskResponse>> UpdateStatus(string id, UpdateStatusRequest request, CancellationToken ct)
        {
            return ToActionResult(await service.UpdateStatusAsync(UserId, id, request.Status!.Value, ct));
        }

        [HttpGet("cursor")]
        public async Task<ActionResult<CursorPaginatedResponse<TaskResponse>>> GetAllByCursor(
            [FromQuery] string? cursor = null,
            [FromQuery] int pageSize = 10,
            CancellationToken cancellationToken = default)
        {
            if (pageSize is < 1 or > 100)
            {
                return BadRequest(new { message = "pageSize must be between 1 and 100." });
            }

            var result = await service.GetAllByCursorAsync(UserId, cursor, pageSize, cancellationToken);
            if (result is null)
            {
                return BadRequest(new { message = "Invalid cursor." });
            }

            return Ok(result);
        }

        private ActionResult<TaskResponse> ToActionResult(TaskUpdateResult result)
        {
            if (result.IsStatusLocked)
            {
                return Problem(
                    statusCode: StatusCodes.Status400BadRequest,
                    title: "Task status is locked.",
                    detail: "Completed tasks can't be reopened.",
                    extensions: new Dictionary<string, object?>
                    {
                        ["code"] = "task_status_locked",
                        ["timestamp"] = DateTime.UtcNow
                    });
            }

            return result.Task is null ? NotFound() : Ok(result.Task);
        }

        [HttpGet("stats")]
        public async Task<ActionResult<TaskStatsResponse>> GetStats(CancellationToken ct) =>
    Ok(await service.GetStatsAsync(UserId, ct));


        [HttpGet("search")]
        public async Task<ActionResult<List<TaskResponse>>> Search(
        [FromQuery, Required, StringLength(100)] string q,
        CancellationToken ct) =>
        Ok(await service.SearchAsync(UserId, q, ct));
    }
}
