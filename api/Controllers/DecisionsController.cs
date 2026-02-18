using Microsoft.AspNetCore.Mvc;
using AFTP.API.Models;
using AFTP.API.Services;

namespace AFTP.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DecisionsController : ControllerBase
{
    private readonly DecisionService _decisionService;

    public DecisionsController(DecisionService decisionService)
    {
        _decisionService = decisionService;
    }

    // GET api/decisions/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetDecision(int id)
    {
        try
        {
            var decision = await _decisionService.GetDecisionByIdAsync(id);
            if (decision == null)
            {
                return NotFound(new { error = $"Decision with ID {id} not found." });
            }
            return Ok(decision);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    // GET api/decisions/user/{userId}
    [HttpGet("user/{userId}")]
    public async Task<IActionResult> GetDecisionsByUser(string userId, [FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
    {
        try
        {
            var decisions = await _decisionService.GetDecisionsByUserIdAsync(userId, startDate, endDate);
            return Ok(decisions);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    // POST api/decisions
    [HttpPost]
    public async Task<IActionResult> CreateDecision([FromBody] CreateDecisionRequest request)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(request.UserId) || 
                string.IsNullOrWhiteSpace(request.DecisionType) || 
                string.IsNullOrWhiteSpace(request.DecisionResult) ||
                request.ProprietaryFactors == null || request.ProprietaryFactors.Count == 0)
            {
                return BadRequest(new { error = "UserId, DecisionType, DecisionResult, and ProprietaryFactors are required." });
            }

            var decision = await _decisionService.CreateDecisionAsync(
                request.UserId,
                request.DecisionType,
                request.DecisionResult,
                request.ProprietaryFactors,
                request.PersonaCategory);

            return CreatedAtAction(nameof(GetDecision), new { id = decision.Id }, decision);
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

public class CreateDecisionRequest
{
    public string UserId { get; set; } = string.Empty;
    public string DecisionType { get; set; } = string.Empty;
    public string DecisionResult { get; set; } = string.Empty;
    public List<string> ProprietaryFactors { get; set; } = new();
    public string? PersonaCategory { get; set; }
}
