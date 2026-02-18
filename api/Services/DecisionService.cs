using AFTP.API.Data.Repositories;
using AFTP.API.Models;

namespace AFTP.API.Services;

public class DecisionService
{
    private readonly IDecisionRepository _decisionRepository;
    private readonly IAuditTrailRepository _auditTrailRepository;
    private readonly TransparencyService _transparencyService;

    public DecisionService(
        IDecisionRepository decisionRepository,
        IAuditTrailRepository auditTrailRepository,
        TransparencyService transparencyService)
    {
        _decisionRepository = decisionRepository;
        _auditTrailRepository = auditTrailRepository;
        _transparencyService = transparencyService;
    }

    public async Task<Decision?> GetDecisionByIdAsync(int id)
    {
        return await _decisionRepository.GetByIdAsync(id);
    }

    public async Task<Decision?> GetLatestDecisionByUserIdAsync(string userId)
    {
        return await _decisionRepository.GetByUserIdAsync(userId);
    }

    public async Task<List<Decision>> GetDecisionsByUserIdAsync(string userId, DateTime? startDate = null, DateTime? endDate = null)
    {
        if (startDate.HasValue && endDate.HasValue)
        {
            return await _decisionRepository.GetByUserIdAndDateRangeAsync(userId, startDate.Value, endDate.Value);
        }

        // If no date range, get last 90 days
        var defaultEnd = DateTime.UtcNow;
        var defaultStart = defaultEnd.AddDays(-90);
        return await _decisionRepository.GetByUserIdAndDateRangeAsync(userId, defaultStart, defaultEnd);
    }

    public async Task<Decision> CreateDecisionAsync(
        string userId,
        string decisionType,
        string decisionResult,
        List<string> proprietaryFactors,
        string? personaCategory = null,
        DateTime? decisionDate = null)
    {
        // Map proprietary factors to general terms using TransparencyService
        var generalFactors = _transparencyService.MapFactorsToGeneralTerms(proprietaryFactors);

        // Generate user-facing explanation
        var explanation = _transparencyService.GenerateUserExplanation(
            decisionType,
            decisionResult,
            generalFactors,
            personaCategory);

        var timestamp = decisionDate ?? DateTime.UtcNow;

        // Create decision
        var decision = new Decision
        {
            UserId = userId,
            DecisionType = decisionType,
            DecisionResult = decisionResult,
            DecisionDate = timestamp,
            GeneralFactors = System.Text.Json.JsonSerializer.Serialize(generalFactors),
            PersonaCategory = personaCategory,
            Explanation = explanation,
            CreatedAt = timestamp
        };

        var createdDecision = await _decisionRepository.CreateAsync(decision);

        // Create audit trail
        var auditTrail = _transparencyService.CreateAuditTrail(
            "Decision",
            createdDecision.Id,
            "Created",
            generalFactors,
            explanation);

        await _auditTrailRepository.CreateAsync(new Models.AuditTrail
        {
            EntityType = "Decision",
            EntityId = createdDecision.Id,
            Action = "Created",
            GeneralFactors = System.Text.Json.JsonSerializer.Serialize(generalFactors),
            Explanation = explanation,
            CreatedAt = timestamp
        });

        return createdDecision;
    }
}
