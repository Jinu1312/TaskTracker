using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskTracker.DTOs.Request;
using TaskTracker.DTOs.Response;
using TaskTracker.Services;

namespace TaskTracker.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public class UsersController(ProfileService service) : ControllerBase
{
    private string UserId => User.FindFirst("sub")!.Value;

    [HttpGet("me")]
    public async Task<ActionResult<ProfileResponse>> GetMe(CancellationToken ct) =>
        Ok(await service.GetAsync(UserId, ct));

    [HttpPut("me")]
    [ProducesResponseType<ProfileResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ProfileResponse>> UpdateMe(UpdateProfileRequest request, CancellationToken ct) =>
        Ok(await service.UpdateAsync(UserId, request, ct));
}
