namespace AFTP.API.Models;

public class Question
{
    public int Id { get; set; }
    public int DecisionId { get; set; }
    public string? UserQuestion { get; set; }
    public string? DetailedExplanation { get; set; } // More detailed general explanation
    public DateTime CreatedAt { get; set; }
}
