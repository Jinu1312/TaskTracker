using System.ComponentModel.DataAnnotations;
using TaskTracker.Models;

namespace TaskTracker.DTOs.Request
{
    public class UpdateStatusRequest
    {
        [Required]
        public TaskState? Status { get; set; }
    }
}