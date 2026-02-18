using AFTP.API.Data.Repositories;
using AFTP.API.Models;

namespace AFTP.API.Services;

public class AppealService
{
    private readonly IAppealRepository _appealRepository;
    private readonly IDecisionRepository _decisionRepository;
    private readonly IAuditTrailRepository _auditTrailRepository;
    private readonly TransparencyService _transparencyService;

    public AppealService(
        IAppealRepository appealRepository,
        IDecisionRepository decisionRepository,
        IAuditTrailRepository auditTrailRepository,
        TransparencyService transparencyService)
    {
        _appealRepository = appealRepository;
        _decisionRepository = decisionRepository;
        _auditTrailRepository = auditTrailRepository;
        _transparencyService = transparencyService;
    }

    public async Task<Appeal?> GetAppealByIdAsync(int id)
    {
        return await _appealRepository.GetByIdAsync(id);
    }

    public async Task<Appeal?> GetAppealByTrackingNumberAsync(string trackingNumber)
    {
        return await _appealRepository.GetByTrackingNumberAsync(trackingNumber);
    }

    public async Task<List<Appeal>> GetAppealsByDecisionIdAsync(int decisionId)
    {
        return await _appealRepository.GetByDecisionIdAsync(decisionId);
    }

    public async Task<List<Appeal>> GetPendingAppealsAsync()
    {
        return await _appealRepository.GetByStatusAsync("Pending");
    }

    public async Task<Appeal> CreateAppealAsync(
        int decisionId,
        string? userExplanation,
        string? additionalContext)
    {
        // Verify decision exists
        var decision = await _decisionRepository.GetByIdAsync(decisionId);
        if (decision == null)
        {
            throw new ArgumentException($"Decision with ID {decisionId} not found.");
        }

        // Generate unique tracking number
        var trackingNumber = await GenerateUniqueTrackingNumberAsync();

        // Create appeal
        var appeal = new Appeal
        {
            DecisionId = decisionId,
            AppealTrackingNumber = trackingNumber,
            UserExplanation = userExplanation,
            AdditionalContext = additionalContext,
            Status = "Pending",
            CreatedAt = DateTime.UtcNow
        };

        var createdAppeal = await _appealRepository.CreateAsync(appeal);

        // Create audit trail
        await _auditTrailRepository.CreateAsync(new AuditTrail
        {
            EntityType = "Appeal",
            EntityId = createdAppeal.Id,
            Action = "Created",
            Explanation = $"Appeal created for decision {decisionId}",
            CreatedAt = DateTime.UtcNow
        });

        return createdAppeal;
    }

    public async Task<Appeal> ReviewAppealAsync(
        int appealId,
        string reviewerId,
        string status,
        string? reviewRationale,
        string? guidanceProvided)
    {
        var appeal = await _appealRepository.GetByIdAsync(appealId);
        if (appeal == null)
        {
            throw new ArgumentException($"Appeal with ID {appealId} not found.");
        }

        // Validate status
        if (status != "Approved" && status != "Denied")
        {
            throw new ArgumentException("Status must be 'Approved' or 'Denied'.");
        }

        // Validate rationale and guidance use approved terms
        if (!string.IsNullOrWhiteSpace(reviewRationale))
        {
            _transparencyService.ValidateText(reviewRationale, "reviewRationale");
        }

        if (!string.IsNullOrWhiteSpace(guidanceProvided))
        {
            _transparencyService.ValidateText(guidanceProvided, "guidanceProvided");
        }

        // Update appeal
        appeal.Status = status;
        appeal.ReviewerId = reviewerId;
        appeal.ReviewDate = DateTime.UtcNow;
        appeal.ReviewRationale = reviewRationale;
        appeal.GuidanceProvided = guidanceProvided;
        appeal.ResolvedAt = DateTime.UtcNow;

        await _appealRepository.UpdateAsync(appeal);

        // Create audit trail
        var auditExplanation = _transparencyService.CreateAuditTrail(
            "Appeal",
            appeal.Id,
            $"Reviewed - {status}",
            new List<string>(), // General factors from decision
            reviewRationale ?? string.Empty);

        await _auditTrailRepository.CreateAsync(new AuditTrail
        {
            EntityType = "Appeal",
            EntityId = appeal.Id,
            Action = $"Reviewed - {status}",
            Explanation = auditExplanation,
            ReviewerId = reviewerId,
            CreatedAt = DateTime.UtcNow
        });

        return appeal;
    }

    private async Task<string> GenerateUniqueTrackingNumberAsync()
    {
        string trackingNumber;
        int attempts = 0;
        const int maxAttempts = 10;

        do
        {
            // Format: APP-YYYY-MMDD-HHMMSS-XXXX (last 4 random)
            var now = DateTime.UtcNow;
            var random = new Random().Next(1000, 9999);
            trackingNumber = $"APP-{now:yyyy}-{now:MMdd}-{now:HHmmss}-{random}";

            attempts++;
            if (attempts >= maxAttempts)
            {
                throw new InvalidOperationException("Failed to generate unique tracking number after multiple attempts.");
            }
        } while (await _appealRepository.TrackingNumberExistsAsync(trackingNumber));

        return trackingNumber;
    }
}
