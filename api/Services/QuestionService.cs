using AFTP.API.Data.Repositories;
using AFTP.API.Models;

namespace AFTP.API.Services;

public class QuestionService
{
    private readonly IQuestionRepository _questionRepository;
    private readonly IDecisionRepository _decisionRepository;
    private readonly IAuditTrailRepository _auditTrailRepository;
    private readonly TransparencyService _transparencyService;

    public QuestionService(
        IQuestionRepository questionRepository,
        IDecisionRepository decisionRepository,
        IAuditTrailRepository auditTrailRepository,
        TransparencyService transparencyService)
    {
        _questionRepository = questionRepository;
        _decisionRepository = decisionRepository;
        _auditTrailRepository = auditTrailRepository;
        _transparencyService = transparencyService;
    }

    public async Task<Question?> GetQuestionByIdAsync(int id)
    {
        return await _questionRepository.GetByIdAsync(id);
    }

    public async Task<List<Question>> GetQuestionsByDecisionIdAsync(int decisionId)
    {
        return await _questionRepository.GetByDecisionIdAsync(decisionId);
    }

    public async Task<Question> CreateQuestionAsync(
        int decisionId,
        string? userQuestion)
    {
        // Verify decision exists
        var decision = await _decisionRepository.GetByIdAsync(decisionId);
        if (decision == null)
        {
            throw new ArgumentException($"Decision with ID {decisionId} not found.");
        }

        // Generate detailed explanation using transparency service
        var generalFactors = decision.GeneralFactors != null
            ? System.Text.Json.JsonSerializer.Deserialize<List<string>>(decision.GeneralFactors) ?? new List<string>()
            : new List<string>();

        var detailedExplanation = _transparencyService.GenerateUserExplanation(
            decision.DecisionType,
            decision.DecisionResult,
            generalFactors,
            decision.PersonaCategory);

        // Add more context for detailed explanation
        detailedExplanation += " Here's more detail about what was considered: " +
                              $"Your persona category is '{decision.PersonaCategory ?? "Standard User"}'. " +
                              "The system evaluates all factors together to make fair, consistent decisions. " +
                              "No single factor determines the outcome—it's a combination of your account characteristics and engagement patterns.";

        var question = new Question
        {
            DecisionId = decisionId,
            UserQuestion = userQuestion,
            DetailedExplanation = detailedExplanation,
            CreatedAt = DateTime.UtcNow
        };

        var createdQuestion = await _questionRepository.CreateAsync(question);

        // Create audit trail
        await _auditTrailRepository.CreateAsync(new AuditTrail
        {
            EntityType = "Question",
            EntityId = createdQuestion.Id,
            Action = "Created",
            Explanation = $"Question created for decision {decisionId}",
            CreatedAt = DateTime.UtcNow
        });

        return createdQuestion;
    }
}
