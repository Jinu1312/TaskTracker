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
        public async Task<ActionResult<List<TaskResponse>>> GetAll([FromQuery] string status, CancellationToken cancellationToken)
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
    }
}

