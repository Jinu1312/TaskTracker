using System.ComponentModel.DataAnnotations;
using TaskTracker.Enums;
using TaskTracker.Models;

namespace TaskTracker.DTOs.Request;

public class UpdateTaskRequest
{
    [Required]
    [StringLength(500)]
    public string Description { get; set; } = string.Empty;

    // Optional, so clients that only send a description leave the status as it is
    public TaskState? Status { get; set; }

    public TaskPriority Priority { get; set; } = TaskPriority.Medium;
    public DateTime? DueDate { get; set; }
}