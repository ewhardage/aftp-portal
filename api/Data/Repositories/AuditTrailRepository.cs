using System.Data;
using AFTP.API.Models;
using Npgsql;

namespace AFTP.API.Data.Repositories;

public class AuditTrailRepository : IAuditTrailRepository
{
    private readonly DatabaseContext _dbContext;

    public AuditTrailRepository(DatabaseContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<AuditTrail?> GetByIdAsync(int id)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            SELECT Id, EntityType, EntityId, Action, GeneralFactors, Explanation, ReviewerId, CreatedAt
            FROM AuditTrails
            WHERE Id = @Id";

        var param = command.CreateParameter();
        param.ParameterName = "@Id";
        param.Value = id;
        command.Parameters.Add(param);

        using var reader = await command.ExecuteReaderAsync();
        if (await reader.ReadAsync())
        {
            return MapToAuditTrail(reader);
        }

        return null;
    }

    public async Task<List<AuditTrail>> GetByEntityAsync(string entityType, int entityId)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            SELECT Id, EntityType, EntityId, Action, GeneralFactors, Explanation, ReviewerId, CreatedAt
            FROM AuditTrails
            WHERE EntityType = @EntityType AND EntityId = @EntityId
            ORDER BY CreatedAt DESC";

        var typeParam = command.CreateParameter();
        typeParam.ParameterName = "@EntityType";
        typeParam.Value = entityType;
        command.Parameters.Add(typeParam);

        var idParam = command.CreateParameter();
        idParam.ParameterName = "@EntityId";
        idParam.Value = entityId;
        command.Parameters.Add(idParam);

        var trails = new List<AuditTrail>();
        using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            trails.Add(MapToAuditTrail(reader));
        }

        return trails;
    }

    public async Task<List<AuditTrail>> GetByDateRangeAsync(DateTime startDate, DateTime endDate)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            SELECT Id, EntityType, EntityId, Action, GeneralFactors, Explanation, ReviewerId, CreatedAt
            FROM AuditTrails
            WHERE CreatedAt >= @StartDate AND CreatedAt <= @EndDate
            ORDER BY CreatedAt DESC";

        var startParam = command.CreateParameter();
        startParam.ParameterName = "@StartDate";
        startParam.Value = startDate;
        command.Parameters.Add(startParam);

        var endParam = command.CreateParameter();
        endParam.ParameterName = "@EndDate";
        endParam.Value = endDate;
        command.Parameters.Add(endParam);

        var trails = new List<AuditTrail>();
        using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            trails.Add(MapToAuditTrail(reader));
        }

        return trails;
    }

    public async Task<AuditTrail> CreateAsync(AuditTrail auditTrail)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            INSERT INTO AuditTrails (EntityType, EntityId, Action, GeneralFactors, Explanation, ReviewerId, CreatedAt)
            VALUES (@EntityType, @EntityId, @Action, @GeneralFactors, @Explanation, @ReviewerId, @CreatedAt)
            RETURNING Id";

        var typeParam = command.CreateParameter();
        typeParam.ParameterName = "@EntityType";
        typeParam.Value = auditTrail.EntityType;
        command.Parameters.Add(typeParam);

        var idParam = command.CreateParameter();
        idParam.ParameterName = "@EntityId";
        idParam.Value = auditTrail.EntityId;
        command.Parameters.Add(idParam);

        var actionParam = command.CreateParameter();
        actionParam.ParameterName = "@Action";
        actionParam.Value = auditTrail.Action;
        command.Parameters.Add(actionParam);

        var factorsParam = command.CreateParameter();
        factorsParam.ParameterName = "@GeneralFactors";
        factorsParam.Value = (object?)auditTrail.GeneralFactors ?? DBNull.Value;
        command.Parameters.Add(factorsParam);

        var explanationParam = command.CreateParameter();
        explanationParam.ParameterName = "@Explanation";
        explanationParam.Value = (object?)auditTrail.Explanation ?? DBNull.Value;
        command.Parameters.Add(explanationParam);

        var reviewerParam = command.CreateParameter();
        reviewerParam.ParameterName = "@ReviewerId";
        reviewerParam.Value = (object?)auditTrail.ReviewerId ?? DBNull.Value;
        command.Parameters.Add(reviewerParam);

        var createdAtParam = command.CreateParameter();
        createdAtParam.ParameterName = "@CreatedAt";
        createdAtParam.Value = auditTrail.CreatedAt;
        command.Parameters.Add(createdAtParam);

        var result = await command.ExecuteScalarAsync();
        auditTrail.Id = Convert.ToInt32(result);

        return auditTrail;
    }

    private AuditTrail MapToAuditTrail(IDataReader reader)
    {
        return new AuditTrail
        {
            Id = reader.GetInt32(reader.GetOrdinal("Id")),
            EntityType = reader.GetString(reader.GetOrdinal("EntityType")),
            EntityId = reader.GetInt32(reader.GetOrdinal("EntityId")),
            Action = reader.GetString(reader.GetOrdinal("Action")),
            GeneralFactors = reader.IsDBNull(reader.GetOrdinal("GeneralFactors"))
                ? null
                : reader.GetString(reader.GetOrdinal("GeneralFactors")),
            Explanation = reader.IsDBNull(reader.GetOrdinal("Explanation"))
                ? null
                : reader.GetString(reader.GetOrdinal("Explanation")),
            ReviewerId = reader.IsDBNull(reader.GetOrdinal("ReviewerId"))
                ? null
                : reader.GetString(reader.GetOrdinal("ReviewerId")),
            CreatedAt = reader.GetDateTime(reader.GetOrdinal("CreatedAt"))
        };
    }
}
