namespace AFTP.API.Models;

public class Appeal
{
    public int Id { get; set; }
    public int DecisionId { get; set; }
    public string AppealTrackingNumber { get; set; } = string.Empty;
    public string? UserExplanation { get; set; }
    public string? AdditionalContext { get; set; }
    public string Status { get; set; } = "Pending"; // 'Pending', 'Approved', 'Denied'
    public string? ReviewerId { get; set; }
    public DateTime? ReviewDate { get; set; }
    public string? ReviewRationale { get; set; } // General terms explanation
    public string? GuidanceProvided { get; set; } // Actionable guidance in general terms
    public DateTime CreatedAt { get; set; }
    public DateTime? ResolvedAt { get; set; }
}
