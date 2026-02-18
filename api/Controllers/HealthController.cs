using Microsoft.AspNetCore.Mvc;
using AFTP.API.Data;

namespace AFTP.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    private readonly DatabaseContext _dbContext;

    public HealthController(DatabaseContext dbContext)
    {
        _dbContext = dbContext;
    }

    // GET api/health
    [HttpGet]
    public IActionResult GetHealth()
    {
        try
        {
            // Test database connection
            using var connection = _dbContext.CreateConnection();
            connection.Open();
            
            // Try a simple query to verify tables exist (PostgreSQL)
            var command = connection.CreateCommand();
            command.CommandText = "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name";
            using var reader = command.ExecuteReader();
            
            var tables = new List<string>();
            while (reader.Read())
            {
                tables.Add(reader.GetString(0));
            }

            return Ok(new
            {
                status = "healthy",
                database = "connected",
                tables = tables,
                timestamp = DateTime.UtcNow
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new
            {
                status = "unhealthy",
                database = "error",
                error = ex.Message,
                timestamp = DateTime.UtcNow
            });
        }
    }
}
