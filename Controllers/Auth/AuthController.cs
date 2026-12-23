using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using TaskTracker.DTOs.Request;
using TaskTracker.Services;

namespace TaskTracker.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(AuthService service) : ControllerBase
{
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request, CancellationToken ct)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var result = await service.RegisterAsync(request, ct);
        if (!result)
            return Conflict(new { message = "Email already exists." });

        return Ok(new { message = "User registered successfully." });
    }

    [HttpPost("login")]
    [EnableRateLimiting("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request, CancellationToken ct)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var token = await service.LoginAsync(request, ct);
        if (token is null)
            return Unauthorized(new { message = "Invalid email or password." });

        return Ok(new { token });
    }

    [Authorize]
    [HttpGet("me")]
    public IActionResult Me() =>
    Ok(new { id = User.FindFirst("sub")?.Value, email = User.FindFirst("email")?.Value });
}