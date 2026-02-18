using System.Data;
using AFTP.API.Data;
using AFTP.API.Data.Repositories;
using Npgsql;

namespace AFTP.API.Services;

public class MetricsService
{
    private readonly DatabaseContext _dbContext;
    private readonly IDecisionRepository _decisionRepository;
    private readonly IAppealRepository _appealRepository;

    public MetricsService(
        DatabaseContext dbContext,
        IDecisionRepository decisionRepository,
        IAppealRepository appealRepository)
    {
        _dbContext = dbContext;
        _decisionRepository = decisionRepository;
        _appealRepository = appealRepository;
    }

    public async Task<Dictionary<string, object>> GetMetricsAsync(DateTime? startDate = null, DateTime? endDate = null)
    {
        var start = startDate ?? DateTime.UtcNow.AddDays(-30);
        var end = endDate ?? DateTime.UtcNow;

        var metrics = new Dictionary<string, object>();

        // Total decisions
        using var connection = (Npgsql.NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (Npgsql.NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            SELECT COUNT(*) 
            FROM Decisions 
            WHERE DecisionDate >= @StartDate AND DecisionDate <= @EndDate";

        var startParam = command.CreateParameter();
        startParam.ParameterName = "@StartDate";
        startParam.Value = start;
        command.Parameters.Add(startParam);

        var endParam = command.CreateParameter();
        endParam.ParameterName = "@EndDate";
        endParam.Value = end;
        command.Parameters.Add(endParam);

        var totalDecisions = Convert.ToInt32(await command.ExecuteScalarAsync());
        metrics["totalDecisions"] = totalDecisions;

        // Decisions by result
        command = (Npgsql.NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            SELECT DecisionResult, COUNT(*) 
            FROM Decisions 
            WHERE DecisionDate >= @StartDate AND DecisionDate <= @EndDate
            GROUP BY DecisionResult";

        startParam = command.CreateParameter();
        startParam.ParameterName = "@StartDate";
        startParam.Value = start;
        command.Parameters.Add(startParam);

        endParam = command.CreateParameter();
        endParam.ParameterName = "@EndDate";
        endParam.Value = end;
        command.Parameters.Add(endParam);

        var decisionsByResult = new Dictionary<string, int>();
        using (var reader = await command.ExecuteReaderAsync())
        {
            while (await reader.ReadAsync())
            {
                decisionsByResult[reader.GetString(0)] = reader.GetInt32(1);
            }
        }
        metrics["decisionsByResult"] = decisionsByResult;

        // Total appeals
        command = (Npgsql.NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            SELECT COUNT(*) 
            FROM Appeals 
            WHERE CreatedAt >= @StartDate AND CreatedAt <= @EndDate";

        startParam = command.CreateParameter();
        startParam.ParameterName = "@StartDate";
        startParam.Value = start;
        command.Parameters.Add(startParam);

        endParam = command.CreateParameter();
        endParam.ParameterName = "@EndDate";
        endParam.Value = end;
        command.Parameters.Add(endParam);

        var totalAppeals = Convert.ToInt32(await command.ExecuteScalarAsync());
        metrics["totalAppeals"] = totalAppeals;

        // Appeals by status
        command = (Npgsql.NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            SELECT Status, COUNT(*) 
            FROM Appeals 
            WHERE CreatedAt >= @StartDate AND CreatedAt <= @EndDate
            GROUP BY Status";

        startParam = command.CreateParameter();
        startParam.ParameterName = "@StartDate";
        startParam.Value = start;
        command.Parameters.Add(startParam);

        endParam = command.CreateParameter();
        endParam.ParameterName = "@EndDate";
        endParam.Value = end;
        command.Parameters.Add(endParam);

        var appealsByStatus = new Dictionary<string, int>();
        using (var reader2 = await command.ExecuteReaderAsync())
        {
            while (await reader2.ReadAsync())
            {
                appealsByStatus[reader2.GetString(0)] = reader2.GetInt32(1);
            }
        }
        metrics["appealsByStatus"] = appealsByStatus;

        // Appeal approval rate
        var approvedAppeals = appealsByStatus.GetValueOrDefault("Approved", 0);
        var deniedAppeals = appealsByStatus.GetValueOrDefault("Denied", 0);
        var resolvedAppeals = approvedAppeals + deniedAppeals;
        var approvalRate = resolvedAppeals > 0 ? (double)approvedAppeals / resolvedAppeals : 0.0;
        metrics["appealApprovalRate"] = approvalRate;

        return metrics;
    }
}
