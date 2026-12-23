using System.ComponentModel.DataAnnotations;

namespace TaskTracker.DTOs.Request;

public class LoginRequest
{
    [Required, EmailAddress(ErrorMessage = "Invalid email address.")]
    public string Email { get; set; } = string.Empty;
    [Required, StringLength(100, MinimumLength = 6, ErrorMessage = "Password must be between 6 and 100 characters.")]
    public string Password { get; set; } = string.Empty;
}