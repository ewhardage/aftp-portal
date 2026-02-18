namespace AFTP.API.Models;

public class AuditTrail
{
    public int Id { get; set; }
    public string EntityType { get; set; } = string.Empty; // 'Decision', 'Appeal', 'Question'
    public int EntityId { get; set; }
    public string Action { get; set; } = string.Empty; // 'Created', 'Reviewed', 'Resolved', etc.
    public string? GeneralFactors { get; set; } // JSON array of general factors
    public string? Explanation { get; set; } // General terms explanation
    public string? ReviewerId { get; set; }
    public DateTime CreatedAt { get; set; }
}
