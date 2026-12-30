using System.ComponentModel.DataAnnotations;
using TaskTracker.Enums;
using TaskTracker.Models;

namespace TaskTracker.DTOs.Request
{
    public class CreateTaskRequest
    {
        [Required]
        [StringLength(500)]
        public string Description { get; set; } = string.Empty;

        public TaskState Status { get; set; } = TaskState.Todo;
        public TaskPriority Priority { get; set; } = TaskPriority.Medium;
        public DateTime? DueDate { get; set; }
    }
}