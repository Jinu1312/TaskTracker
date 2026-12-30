using System.ComponentModel.DataAnnotations;
using TaskTracker.Enums;
using TaskTracker.Models;

namespace TaskTracker.DTOs.Request
{
    public class UpdateStatusRequest
    {
        [Required]
        public TaskState? Status { get; set; }
    }
}