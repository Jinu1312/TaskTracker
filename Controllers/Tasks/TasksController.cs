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
    }
}

