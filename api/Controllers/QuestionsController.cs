using Microsoft.AspNetCore.Mvc;
using AFTP.API.Models;
using AFTP.API.Services;

namespace AFTP.API.Controllers;

[ApiController]
[Route("api/decisions/{decisionId}/[controller]")]
public class QuestionsController : ControllerBase
{
    private readonly QuestionService _questionService;

    public QuestionsController(QuestionService questionService)
    {
        _questionService = questionService;
    }

    // POST api/decisions/{decisionId}/questions
    [HttpPost]
    public async Task<IActionResult> CreateQuestion(int decisionId, [FromBody] CreateQuestionRequest request)
    {
        try
        {
            var question = await _questionService.CreateQuestionAsync(
                decisionId,
                request.UserQuestion);

            return CreatedAtAction(nameof(GetQuestion), new { decisionId, questionId = question.Id }, question);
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

    // GET api/decisions/{decisionId}/questions/{questionId}
    [HttpGet("{questionId}")]
    public async Task<IActionResult> GetQuestion(int decisionId, int questionId)
    {
        try
        {
            var question = await _questionService.GetQuestionByIdAsync(questionId);
            if (question == null)
            {
                return NotFound(new { error = $"Question with ID {questionId} not found." });
            }

            if (question.DecisionId != decisionId)
            {
                return BadRequest(new { error = "Question does not belong to the specified decision." });
            }

            return Ok(question);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    // GET api/decisions/{decisionId}/questions
    [HttpGet]
    public async Task<IActionResult> GetQuestionsByDecision(int decisionId)
    {
        try
        {
            var questions = await _questionService.GetQuestionsByDecisionIdAsync(decisionId);
            return Ok(questions);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }
}

public class CreateQuestionRequest
{
    public string? UserQuestion { get; set; }
}
