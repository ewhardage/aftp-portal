using Microsoft.AspNetCore.Mvc;
using AFTP.API.Data.Repositories;

namespace AFTP.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuditTrailController : ControllerBase
{
    private readonly IAuditTrailRepository _auditTrailRepository;

    public AuditTrailController(IAuditTrailRepository auditTrailRepository)
    {
        _auditTrailRepository = auditTrailRepository;
    }

    // GET api/audittrail
    [HttpGet]
    public async Task<IActionResult> GetAuditTrails(
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate,
        [FromQuery] string? entityType,
        [FromQuery] int? entityId)
    {
        try
        {
            List<AFTP.API.Models.AuditTrail> trails;

            if (entityType != null && entityId.HasValue)
            {
                trails = await _auditTrailRepository.GetByEntityAsync(entityType, entityId.Value);
            }
            else if (startDate.HasValue && endDate.HasValue)
            {
                trails = await _auditTrailRepository.GetByDateRangeAsync(startDate.Value, endDate.Value);
            }
            else
            {
                // Default to last 30 days
                var end = DateTime.UtcNow;
                var start = end.AddDays(-30);
                trails = await _auditTrailRepository.GetByDateRangeAsync(start, end);
            }

            return Ok(trails);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    // GET api/audittrail/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetAuditTrail(int id)
    {
        try
        {
            var trail = await _auditTrailRepository.GetByIdAsync(id);
            if (trail == null)
            {
                return NotFound(new { error = $"Audit trail with ID {id} not found." });
            }
            return Ok(trail);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }
}
