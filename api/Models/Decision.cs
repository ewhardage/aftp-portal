namespace AFTP.API.Models;

public class Decision
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public string DecisionType { get; set; } = string.Empty; // 'Access', 'Priority', 'Service', etc.
    public string DecisionResult { get; set; } = string.Empty; // 'Granted', 'Denied', 'Prioritized', etc.
    public DateTime DecisionDate { get; set; }
    public string? GeneralFactors { get; set; } // JSON array of general factors
    public string? PersonaCategory { get; set; } // 'High Engagement', 'Active User', etc.
    public string? Explanation { get; set; } // General explanation using approved terms
    public DateTime CreatedAt { get; set; }
}
