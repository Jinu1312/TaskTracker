using Microsoft.AspNetCore.Mvc;
using TaskTracker.DTOs.Request;
using TaskTracker.DTOs.Response;
using TaskTracker.Services;

namespace TaskTracker.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TasksController(TaskService service) : ControllerBase
    {
        [HttpPost]
        public async Task<ActionResult<TaskResponse>> Create(CreateTaskRequest request, CancellationToken cancellationToken)
        {
            var response = await service.CreateAsync(request, cancellationToken);
            return StatusCode(StatusCodes.Status201Created, response);
        }

        [HttpGet]
        public async Task<ActionResult<List<TaskResponse>>> GetAll([FromQuery] string? status, CancellationToken cancellationToken)
        {
            var tasks = await service.GetAllAsync(status, cancellationToken);
            return tasks is null
            ? BadRequest(new { message = "Use todo, in-progress, done or not-done." })
            : Ok(tasks);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<TaskResponse>> GetById(string id, CancellationToken cancellationToken)
        {
            var task = await service.GetByIdAsync(id, cancellationToken);
            return task is null ? NotFound() : Ok(task);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<TaskResponse>> Update(string id, UpdateTaskRequest request, CancellationToken ct)
        {
            var task = await service.UpdateAsync(id, request, ct);
            return task is null ? NotFound() : Ok(task);
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete(string id, CancellationToken ct)
        {
            var deleted = await service.DeleteAsync(id, ct);
            return deleted ? Ok() : NotFound();
        }

        [HttpPatch("{id}/status")]
        public async Task<ActionResult<TaskResponse>> UpdateStatus(string id, UpdateStatusRequest request, CancellationToken ct)
        {
            var task = await service.UpdateStatusAsync(id, request.Status!.Value, ct);
            return task is null ? NotFound() : Ok(task);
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

            var result = await service.GetAllByCursorAsync(cursor, pageSize, cancellationToken);
            if (result is null)
            {
                return BadRequest(new { message = "Invalid cursor." });
            }

            return Ok(result);
        }
    }
}
