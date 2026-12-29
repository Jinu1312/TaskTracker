using System.ComponentModel.DataAnnotations;

namespace TaskTracker.DTOs.Request;

public class UpdateProfileRequest
{
    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;
}
