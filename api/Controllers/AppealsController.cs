using Microsoft.AspNetCore.Mvc;
using AFTP.API.Models;
using AFTP.API.Services;

namespace AFTP.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AppealsController : ControllerBase
{
    private readonly AppealService _appealService;

    public AppealsController(AppealService appealService)
    {
        _appealService = appealService;
    }

    // POST api/appeals
    [HttpPost]
    public async Task<IActionResult> CreateAppeal([FromBody] CreateAppealRequest request)
    {
        try
        {
            if (request.DecisionId <= 0)
            {
                return BadRequest(new { error = "DecisionId is required." });
            }

            var appeal = await _appealService.CreateAppealAsync(
                request.DecisionId,
                request.UserExplanation,
                request.AdditionalContext);

            return CreatedAtAction(nameof(GetAppeal), new { trackingNumber = appeal.AppealTrackingNumber }, appeal);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    // GET api/appeals/{trackingNumber}
    [HttpGet("{trackingNumber}")]
    public async Task<IActionResult> GetAppeal(string trackingNumber)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(trackingNumber))
            {
                return BadRequest(new { error = "Tracking number is required." });
            }

            var appeal = await _appealService.GetAppealByTrackingNumberAsync(trackingNumber);
            if (appeal == null)
            {
                return NotFound(new { error = $"Appeal with tracking number {trackingNumber} not found." });
            }
            return Ok(appeal);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    // GET api/appeals/decision/{decisionId}
    [HttpGet("decision/{decisionId}")]
    public async Task<IActionResult> GetAppealsByDecision(int decisionId)
    {
        try
        {
            var appeals = await _appealService.GetAppealsByDecisionIdAsync(decisionId);
            return Ok(appeals);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    // GET api/appeals/pending
    [HttpGet("pending")]
    public async Task<IActionResult> GetPendingAppeals()
    {
        try
        {
            var appeals = await _appealService.GetPendingAppealsAsync();
            return Ok(appeals);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    // PUT api/appeals/{id}/review
    [HttpPut("{id}/review")]
    public async Task<IActionResult> ReviewAppeal(int id, [FromBody] AppealReviewRequest review)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(review.ReviewerId))
            {
                return BadRequest(new { error = "ReviewerId is required." });
            }

            if (review.Status != "Approved" && review.Status != "Denied")
            {
                return BadRequest(new { error = "Status must be 'Approved' or 'Denied'." });
            }

            var appeal = await _appealService.ReviewAppealAsync(
                id,
                review.ReviewerId,
                review.Status,
                review.ReviewRationale,
                review.GuidanceProvided);

            return Ok(appeal);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            // TransparencyService validation failure
            return BadRequest(new { error = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }
}

public class CreateAppealRequest
{
    public int DecisionId { get; set; }
    public string? UserExplanation { get; set; }
    public string? AdditionalContext { get; set; }
}

public class AppealReviewRequest
{
    public string ReviewerId { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? ReviewRationale { get; set; }
    public string? GuidanceProvided { get; set; }
}
