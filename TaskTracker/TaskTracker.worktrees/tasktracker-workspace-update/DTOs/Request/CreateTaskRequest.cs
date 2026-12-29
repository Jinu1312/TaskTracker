using System.ComponentModel.DataAnnotations;

namespace TaskTracker.DTOs.Request
{
    public class CreateTaskRequest
    {
        [Required]
        [StringLength(500)]
        public string Description { get; set; } = string.Empty;
    }
}