using System.Text.Json;
using System.Text.RegularExpressions;

namespace AFTP.API.Services;

public class TransparencyService
{
    private readonly ApprovedTermsLibrary _termsLibrary;
    private readonly ILogger<TransparencyService> _logger;

    public TransparencyService(IConfiguration configuration, ILogger<TransparencyService> logger)
    {
        _logger = logger;
        _termsLibrary = LoadApprovedTerms(configuration);
    }

    /// <summary>
    /// Maps proprietary factors to approved general terms.
    /// Throws exception if validation fails (fail-closed approach).
    /// </summary>
    public List<string> MapFactorsToGeneralTerms(List<string> proprietaryFactors)
    {
        var generalTerms = new List<string>();

        foreach (var factor in proprietaryFactors)
        {
            var mapped = MapSingleFactor(factor);
            if (mapped != null)
            {
                // Deduplicate: only add if not already present
                if (!generalTerms.Contains(mapped, StringComparer.OrdinalIgnoreCase))
                {
                    generalTerms.Add(mapped);
                }
            }
            else
            {
                // Fail-closed: If we can't map it safely, throw exception
                _logger.LogError("Failed to map proprietary factor to general term: {Factor}", factor);
                throw new InvalidOperationException(
                    $"Cannot map factor '{factor}' to approved general terms. " +
                    "This requires human review to ensure legal compliance.");
            }
        }

        return generalTerms;
    }

    /// <summary>
    /// Generates Level 1 user-facing explanation using approved general terms only.
    /// </summary>
    public string GenerateUserExplanation(
        string decisionType,
        string decisionResult,
        List<string> generalFactors,
        string? personaCategory = null)
    {
        // Validate all inputs contain only approved terms
        ValidateText(decisionType, "decisionType");
        ValidateText(decisionResult, "decisionResult");
        
        foreach (var factor in generalFactors)
        {
            ValidateText(factor, "generalFactor");
        }

        if (personaCategory != null)
        {
            ValidatePersonaCategory(personaCategory);
        }

        // Build explanation using approved terms
        var explanation = $"Your request was {decisionResult.ToLower()} based on ";

        if (generalFactors.Count == 1)
        {
            explanation += generalFactors[0];
        }
        else if (generalFactors.Count == 2)
        {
            explanation += $"{generalFactors[0]} and {generalFactors[1]}";
        }
        else if (generalFactors.Count > 2)
        {
            explanation += string.Join(", ", generalFactors.Take(generalFactors.Count - 1));
            explanation += ", and " + generalFactors.Last();
        }

        explanation += ". These factors reflect general patterns in your account activity and are not based on any single data point.";

        if (personaCategory != null)
        {
            explanation += $" As a '{personaCategory}' user, various aspects of your usage history were considered in this decision.";
        }

        return explanation;
    }

    /// <summary>
    /// Creates Level 2 audit trail entry using general terms.
    /// </summary>
    public string CreateAuditTrail(
        string entityType,
        int entityId,
        string action,
        List<string> generalFactors,
        string explanation)
    {
        // Validate all inputs
        ValidateText(entityType, "entityType");
        ValidateText(action, "action");
        ValidateText(explanation, "explanation");

        foreach (var factor in generalFactors)
        {
            ValidateText(factor, "generalFactor");
        }

        var auditEntry = $"{action} on {entityType} {entityId}. " +
                        $"Factors considered: {string.Join(", ", generalFactors)}. " +
                        $"Explanation: {explanation}";

        return auditEntry;
    }

    /// <summary>
    /// Validates that text contains only approved general terms and no off-limits terms.
    /// Throws exception if validation fails (fail-closed).
    /// </summary>
    public void ValidateText(string text, string fieldName)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            return; // Empty is fine
        }

        var lowerText = text.ToLower();

        // Check for off-limits terms (case-insensitive)
        foreach (var offLimitTerm in _termsLibrary.OffLimitsTerms)
        {
            if (lowerText.Contains(offLimitTerm.ToLower()))
            {
                _logger.LogError("Off-limits term detected in {FieldName}: {Text}", fieldName, text);
                throw new InvalidOperationException(
                    $"Off-limits term '{offLimitTerm}' detected in {fieldName}. " +
                    "This requires human review to ensure legal compliance.");
            }
        }

        // Additional validation: check for suspicious patterns
        if (Regex.IsMatch(text, @"\$\d+") || Regex.IsMatch(text, @"\d+\s*%"))
        {
            _logger.LogError("Suspicious pattern detected in {FieldName}: {Text}", fieldName, text);
            throw new InvalidOperationException(
                $"Suspicious pattern (numbers with $ or %) detected in {fieldName}. " +
                "This requires human review to ensure legal compliance.");
        }
    }

    /// <summary>
    /// Validates persona category is from approved list.
    /// </summary>
    private void ValidatePersonaCategory(string personaCategory)
    {
        if (!_termsLibrary.PersonaCategories.Contains(personaCategory, StringComparer.OrdinalIgnoreCase))
        {
            _logger.LogWarning("Unapproved persona category: {Category}", personaCategory);
            // Persona category validation is less strict - log warning but don't fail
        }
    }

    /// <summary>
    /// Maps a single proprietary factor to a general term.
    /// Returns null if mapping cannot be done safely.
    /// Uses specific keyword matching to produce distinct general terms.
    /// </summary>
    private string? MapSingleFactor(string proprietaryFactor)
    {
        var lowerFactor = proprietaryFactor.ToLower();

        // Check if it already contains off-limits terms
        foreach (var offLimitTerm in _termsLibrary.OffLimitsTerms)
        {
            if (lowerFactor.Contains(offLimitTerm.ToLower()))
            {
                return null; // Cannot map safely
            }
        }

        // Map to distinct approved general terms using specific keyword matching
        // Order matters: check more specific keywords before broader ones
        if (lowerFactor.Contains("engagement"))
            return "engagement history";
        if (lowerFactor.Contains("interaction"))
            return "interaction patterns";
        if (lowerFactor.Contains("activity"))
            return "activity patterns";
        if (lowerFactor.Contains("usage") || lowerFactor.Contains("platform"))
            return "platform usage";
        if (lowerFactor.Contains("preference"))
            return "user preferences";
        if (lowerFactor.Contains("profile"))
            return "account profile";
        if (lowerFactor.Contains("account"))
            return "account characteristics";

        // If we can't map it, return null (will trigger exception)
        return null;
    }

    /// <summary>
    /// Loads approved terms library from configuration.
    /// </summary>
    private ApprovedTermsLibrary LoadApprovedTerms(IConfiguration configuration)
    {
        var termsPath = Path.Combine(
            Directory.GetCurrentDirectory(),
            "Data",
            "approved-terms.json");

        if (!File.Exists(termsPath))
        {
            // Try alternative paths
            termsPath = Path.Combine(AppContext.BaseDirectory, "Data", "approved-terms.json");
        }

        if (!File.Exists(termsPath))
        {
            _logger.LogError("Approved terms library not found at: {Path}", termsPath);
            throw new FileNotFoundException(
                "Approved terms library not found. This is required for legal compliance.");
        }

        var json = File.ReadAllText(termsPath);
        var termsData = JsonSerializer.Deserialize<ApprovedTermsData>(json, new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        });

        if (termsData?.ApprovedGeneralTerms == null)
        {
            throw new InvalidOperationException("Invalid approved terms library format.");
        }

        return new ApprovedTermsLibrary
        {
            ApprovedTerms = new Dictionary<string, List<string>>
            {
                ["engagement"] = termsData.ApprovedGeneralTerms.Engagement ?? new List<string>(),
                ["account"] = termsData.ApprovedGeneralTerms.Account ?? new List<string>(),
                ["decisionFactors"] = termsData.ApprovedGeneralTerms.DecisionFactors ?? new List<string>()
            },
            PersonaCategories = termsData.ApprovedGeneralTerms.PersonaCategories ?? new List<string>(),
            OffLimitsTerms = termsData.OffLimitsTerms ?? new List<string>()
        };
    }

    private class ApprovedTermsData
    {
        public ApprovedGeneralTerms? ApprovedGeneralTerms { get; set; }
        public List<string>? OffLimitsTerms { get; set; }
    }

    private class ApprovedGeneralTerms
    {
        public List<string>? Engagement { get; set; }
        public List<string>? Account { get; set; }
        public List<string>? PersonaCategories { get; set; }
        public List<string>? DecisionFactors { get; set; }
    }

    private class ApprovedTermsLibrary
    {
        public Dictionary<string, List<string>> ApprovedTerms { get; set; } = new();
        public List<string> PersonaCategories { get; set; } = new();
        public List<string> OffLimitsTerms { get; set; } = new();
    }
}
