using Microsoft.AspNetCore.Mvc;
using AFTP.API.Services;
using AFTP.API.Data;
using System.Linq;

namespace AFTP.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SeedController : ControllerBase
{
    private readonly DecisionService _decisionService;
    private readonly AppealService _appealService;
    private readonly QuestionService _questionService;
    private readonly ILogger<SeedController> _logger;

    public SeedController(
        DecisionService decisionService,
        AppealService appealService,
        QuestionService questionService,
        ILogger<SeedController> logger)
    {
        _decisionService = decisionService;
        _appealService = appealService;
        _questionService = questionService;
        _logger = logger;
    }

    // POST api/seed
    [HttpPost]
    public async Task<IActionResult> SeedData()
    {
        try
        {
            var results = new
            {
                decisionsCreated = 0,
                appealsCreated = 0,
                questionsCreated = 0,
                errors = new List<string>()
            };

            var decisionResults = new List<(int Id, string Result)>();

            // Generate sample decisions
            var sampleDecisions = GenerateSampleDecisions();
            
            foreach (var decisionData in sampleDecisions)
            {
                try
                {
                    var decision = await _decisionService.CreateDecisionAsync(
                        decisionData.UserId,
                        decisionData.DecisionType,
                        decisionData.DecisionResult,
                        decisionData.ProprietaryFactors,
                        decisionData.PersonaCategory,
                        decisionData.DecisionDate);
                    
                    decisionResults.Add((decision.Id, decisionData.DecisionResult));
                    results = new
                    {
                        decisionsCreated = results.decisionsCreated + 1,
                        appealsCreated = results.appealsCreated,
                        questionsCreated = results.questionsCreated,
                        errors = results.errors
                    };
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error creating decision for user {UserId}", decisionData.UserId);
                    results.errors.Add($"Decision creation failed: {ex.Message}");
                }
            }

            // Generate sample appeals ONLY for denied decisions
            var appealExplanations = new[]
            {
                "I believe my account history and engagement should qualify me for access.",
                "I'd like my recent platform activity to be reconsidered in this decision.",
                "I think my usage patterns demonstrate I should be eligible for this service.",
                "My account has been active and in good standing, and I'd like this reviewed.",
                "I believe this decision doesn't reflect my current engagement with the platform."
            };
            var appealContexts = new[]
            {
                "I have been using the platform regularly for over a year.",
                "My account activity has increased significantly in recent months.",
                "I regularly engage with multiple features across the platform.",
                "I've maintained consistent activity patterns since creating my account.",
                "My usage history shows growing engagement over time."
            };
            var random = new Random(42);

            var deniedDecisionIds = decisionResults
                .Where(d => d.Result == "Denied")
                .Select(d => d.Id)
                .Take(Math.Max(1, decisionResults.Count(d => d.Result == "Denied") / 2))
                .ToList();
            var appealIndex = 0;
            foreach (var decisionId in deniedDecisionIds)
            {
                try
                {
                    var appeal = await _appealService.CreateAppealAsync(
                        decisionId,
                        appealExplanations[appealIndex % appealExplanations.Length],
                        appealContexts[appealIndex % appealContexts.Length]);

                    // Review some appeals with varied reviewers and rationale
                    if (appealIndex % 3 == 0)
                    {
                        await _appealService.ReviewAppealAsync(
                            appeal.Id,
                            "reviewer-001",
                            "Approved",
                            "After reviewing additional context about your engagement history, the original decision has been updated in your favor.",
                            "Your account profile has been updated. Continue using the platform regularly to maintain your standing.");
                    }
                    else if (appealIndex % 3 == 1)
                    {
                        await _appealService.ReviewAppealAsync(
                            appeal.Id,
                            "reviewer-002",
                            "Denied",
                            "After careful review, the original decision stands based on current account characteristics.",
                            "Increasing your platform engagement and exploring more features may improve future decisions.");
                    }
                    // else: leave as Pending

                    appealIndex++;
                    results = new
                    {
                        decisionsCreated = results.decisionsCreated,
                        appealsCreated = results.appealsCreated + 1,
                        questionsCreated = results.questionsCreated,
                        errors = results.errors
                    };
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error creating appeal for decision {DecisionId}", decisionId);
                    results.errors.Add($"Appeal creation failed: {ex.Message}");
                    appealIndex++;
                }
            }

            // Generate sample questions (can be for any decision)
            var questionTexts = new[]
            {
                "Why was this decision made?",
                "What factors were most important in this decision?",
                "How can I improve my chances for a different outcome?",
                "Can you explain what account characteristics were considered?",
                "What does my engagement history have to do with this decision?"
            };

            var allDecisionIds = decisionResults.Select(d => d.Id).ToList();
            var questionIndex = 0;
            foreach (var decisionId in allDecisionIds.Take(allDecisionIds.Count / 4))
            {
                try
                {
                    await _questionService.CreateQuestionAsync(
                        decisionId,
                        questionTexts[questionIndex % questionTexts.Length]);
                    questionIndex++;
                    results = new
                    {
                        decisionsCreated = results.decisionsCreated,
                        appealsCreated = results.appealsCreated,
                        questionsCreated = results.questionsCreated + 1,
                        errors = results.errors
                    };
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error creating question for decision {DecisionId}", decisionId);
                    results.errors.Add($"Question creation failed: {ex.Message}");
                    questionIndex++;
                }
            }

            return Ok(new
            {
                message = "Data seeding completed",
                results = new
                {
                    decisionsCreated = results.decisionsCreated,
                    appealsCreated = results.appealsCreated,
                    questionsCreated = results.questionsCreated,
                    errors = results.errors
                }
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during data seeding");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    // DELETE api/seed - Clear all data for fresh re-seed
    [HttpDelete]
    public async Task<IActionResult> ClearAllData()
    {
        try
        {
            var dbContext = HttpContext.RequestServices.GetRequiredService<DatabaseContext>();
            using var connection = (Npgsql.NpgsqlConnection)dbContext.CreateConnection();
            await connection.OpenAsync();

            // Order matters: delete dependent tables first to avoid FK violations
            var tables = new[] { "appeals", "questions", "audittrails", "metrics", "decisions" };
            foreach (var table in tables)
            {
                using var cmd = connection.CreateCommand();
                cmd.CommandText = $"DELETE FROM {table}";
                await cmd.ExecuteNonQueryAsync();
            }

            return Ok(new { message = "All data cleared successfully." });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error clearing data");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    // DELETE api/seed/cleanup-appeals
    [HttpDelete("cleanup-appeals")]
    public async Task<IActionResult> CleanupIncorrectAppeals()
    {
        try
        {
            // Get database context to run raw SQL
            var dbContext = HttpContext.RequestServices.GetRequiredService<DatabaseContext>();
            
            // Get all appeals on granted decisions
            var incorrectAppeals = new List<object>();
            
            using (var connection = (Npgsql.NpgsqlConnection)dbContext.CreateConnection())
            {
                await connection.OpenAsync();
                
                // Find incorrect appeals
                using (var findCmd = connection.CreateCommand())
                {
                    findCmd.CommandText = @"
                        SELECT 
                            a.""Id"" as AppealId,
                            a.""AppealTrackingNumber"",
                            d.""Id"" as DecisionId,
                            d.""DecisionResult""
                        FROM ""Appeals"" a
                        JOIN ""Decisions"" d ON a.""DecisionId"" = d.""Id""
                        WHERE d.""DecisionResult"" != 'Denied'
                    ";
                    
                    using (var reader = await findCmd.ExecuteReaderAsync())
                    {
                        while (await reader.ReadAsync())
                        {
                            incorrectAppeals.Add(new
                            {
                                AppealId = reader.GetInt32(0),
                                AppealTrackingNumber = reader.GetString(1),
                                DecisionId = reader.GetInt32(2),
                                DecisionResult = reader.GetString(3)
                            });
                        }
                    }
                }
                
                if (incorrectAppeals.Count == 0)
                {
                    return Ok(new { message = "No incorrect appeals found. All appeals are correctly associated with denied decisions.", deleted = 0 });
                }
                
                // Delete incorrect appeals
                int deletedCount = 0;
                using (var deleteCmd = connection.CreateCommand())
                {
                    deleteCmd.CommandText = @"
                        DELETE FROM ""Appeals""
                        WHERE ""DecisionId"" IN (
                            SELECT ""Id"" FROM ""Decisions"" WHERE ""DecisionResult"" != 'Denied'
                        )
                    ";
                    deletedCount = await deleteCmd.ExecuteNonQueryAsync();
                }
                
                return Ok(new
                {
                    message = $"Successfully deleted {deletedCount} incorrect appeals.",
                    deleted = deletedCount,
                    incorrectAppeals = incorrectAppeals
                });
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during appeal cleanup");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    private List<SampleDecisionData> GenerateSampleDecisions()
    {
        var decisions = new List<SampleDecisionData>();
        var random = new Random(42); // Fixed seed for reproducible results
        var userIds = new[] { "USR-2847", "USR-1234", "USR-5678", "USR-9012", "USR-3456" };
        var decisionTypes = new[] { "Access", "Priority", "Service" };
        var personas = new[] { "High Engagement", "Active User", "Regular User", "New User" };

        // Factor sets that map to DISTINCT general terms per persona
        var factorsByPersona = new Dictionary<string, List<string>[]>
        {
            ["High Engagement"] = new[]
            {
                new List<string> { "engagement_score", "interaction_depth", "account_tenure" },
                new List<string> { "engagement_score", "activity_frequency", "account_tenure" },
                new List<string> { "engagement_score", "platform_usage_rate", "preference_match" },
            },
            ["Active User"] = new[]
            {
                new List<string> { "activity_frequency", "account_tenure" },
                new List<string> { "engagement_score", "account_tenure" },
                new List<string> { "activity_frequency", "preference_match" },
            },
            ["Regular User"] = new[]
            {
                new List<string> { "account_tenure", "preference_match" },
                new List<string> { "account_tenure", "profile_completeness" },
                new List<string> { "preference_match", "platform_usage_rate" },
            },
            ["New User"] = new[]
            {
                new List<string> { "profile_completeness", "engagement_score" },
                new List<string> { "account_tenure", "activity_frequency" },
                new List<string> { "profile_completeness", "platform_usage_rate" },
            }
        };

        // Generate 20 decisions spread over last 60 days
        for (int i = 0; i < 20; i++)
        {
            // Spread dates: most recent first, weighted toward recent
            var daysAgo = random.Next(100) < 60 ? random.Next(0, 21) : random.Next(21, 60);
            var decisionDate = DateTime.UtcNow.AddDays(-daysAgo)
                .AddHours(random.Next(8, 18))
                .AddMinutes(random.Next(0, 60));

            var decisionType = decisionTypes[random.Next(decisionTypes.Length)];
            var userId = userIds[random.Next(userIds.Length)];
            var persona = personas[random.Next(personas.Length)];

            // Determine result based on persona
            string result;
            if (persona == "High Engagement")
                result = random.Next(100) < 80 ? "Granted" : "Denied";
            else if (persona == "Active User")
                result = random.Next(100) < 60 ? "Granted" : "Denied";
            else if (persona == "Regular User")
                result = random.Next(100) < 40 ? "Granted" : "Denied";
            else
                result = random.Next(100) < 30 ? "Granted" : "Denied";

            // Pick a varied factor set for this persona
            var factorSets = factorsByPersona[persona];
            var factors = factorSets[random.Next(factorSets.Length)];

            decisions.Add(new SampleDecisionData
            {
                UserId = userId,
                DecisionType = decisionType,
                DecisionResult = result,
                ProprietaryFactors = factors,
                PersonaCategory = persona,
                DecisionDate = decisionDate
            });
        }

        return decisions;
    }

    private class SampleDecisionData
    {
        public string UserId { get; set; } = string.Empty;
        public string DecisionType { get; set; } = string.Empty;
        public string DecisionResult { get; set; } = string.Empty;
        public List<string> ProprietaryFactors { get; set; } = new();
        public string? PersonaCategory { get; set; }
        public DateTime DecisionDate { get; set; }
    }
}
