using System.Data;
using AFTP.API.Models;
using Npgsql;

namespace AFTP.API.Data.Repositories;

public class DecisionRepository : IDecisionRepository
{
    private readonly DatabaseContext _dbContext;

    public DecisionRepository(DatabaseContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Decision?> GetByIdAsync(int id)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            SELECT Id, UserId, DecisionType, DecisionResult, DecisionDate, 
                   GeneralFactors, PersonaCategory, Explanation, CreatedAt
            FROM Decisions
            WHERE Id = @Id";

        var param = command.CreateParameter();
        param.ParameterName = "@Id";
        param.Value = id;
        command.Parameters.Add(param);

        using var reader = await command.ExecuteReaderAsync();
        if (await reader.ReadAsync())
        {
            return MapToDecision(reader);
        }

        return null;
    }

    public async Task<Decision?> GetByUserIdAsync(string userId)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            SELECT Id, UserId, DecisionType, DecisionResult, DecisionDate, 
                   GeneralFactors, PersonaCategory, Explanation, CreatedAt
            FROM Decisions
            WHERE UserId = @UserId
            ORDER BY DecisionDate DESC
            LIMIT 1";

        var param = command.CreateParameter();
        param.ParameterName = "@UserId";
        param.Value = userId;
        command.Parameters.Add(param);

        using var reader = await command.ExecuteReaderAsync();
        if (await reader.ReadAsync())
        {
            return MapToDecision(reader);
        }

        return null;
    }

    public async Task<List<Decision>> GetByUserIdAndDateRangeAsync(string userId, DateTime startDate, DateTime endDate)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            SELECT Id, UserId, DecisionType, DecisionResult, DecisionDate, 
                   GeneralFactors, PersonaCategory, Explanation, CreatedAt
            FROM Decisions
            WHERE UserId = @UserId
              AND DecisionDate >= @StartDate
              AND DecisionDate <= @EndDate
            ORDER BY DecisionDate DESC";

        var userIdParam = command.CreateParameter();
        userIdParam.ParameterName = "@UserId";
        userIdParam.Value = userId;
        command.Parameters.Add(userIdParam);

        var startParam = command.CreateParameter();
        startParam.ParameterName = "@StartDate";
        startParam.Value = startDate;
        command.Parameters.Add(startParam);

        var endParam = command.CreateParameter();
        endParam.ParameterName = "@EndDate";
        endParam.Value = endDate;
        command.Parameters.Add(endParam);

        var decisions = new List<Decision>();
        using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            decisions.Add(MapToDecision(reader));
        }

        return decisions;
    }

    public async Task<Decision> CreateAsync(Decision decision)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            INSERT INTO Decisions (UserId, DecisionType, DecisionResult, DecisionDate, 
                                  GeneralFactors, PersonaCategory, Explanation, CreatedAt)
            VALUES (@UserId, @DecisionType, @DecisionResult, @DecisionDate, 
                    @GeneralFactors, @PersonaCategory, @Explanation, @CreatedAt)
            RETURNING Id";

        AddParameters(command, decision);

        var id = await command.ExecuteScalarAsync();
        decision.Id = Convert.ToInt32(id);

        return decision;
    }

    public async Task UpdateAsync(Decision decision)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            UPDATE Decisions
            SET UserId = @UserId,
                DecisionType = @DecisionType,
                DecisionResult = @DecisionResult,
                DecisionDate = @DecisionDate,
                GeneralFactors = @GeneralFactors,
                PersonaCategory = @PersonaCategory,
                Explanation = @Explanation
            WHERE Id = @Id";

        AddParameters(command, decision);

        var idParam = command.CreateParameter();
        idParam.ParameterName = "@Id";
        idParam.Value = decision.Id;
        command.Parameters.Add(idParam);

        await command.ExecuteNonQueryAsync();
    }

    public async Task DeleteAsync(int id)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = "DELETE FROM Decisions WHERE Id = @Id";

        var param = command.CreateParameter();
        param.ParameterName = "@Id";
        param.Value = id;
        command.Parameters.Add(param);

        await command.ExecuteNonQueryAsync();
    }

    private void AddParameters(IDbCommand command, Decision decision)
    {
        var userIdParam = command.CreateParameter();
        userIdParam.ParameterName = "@UserId";
        userIdParam.Value = decision.UserId;
        command.Parameters.Add(userIdParam);

        var typeParam = command.CreateParameter();
        typeParam.ParameterName = "@DecisionType";
        typeParam.Value = decision.DecisionType;
        command.Parameters.Add(typeParam);

        var resultParam = command.CreateParameter();
        resultParam.ParameterName = "@DecisionResult";
        resultParam.Value = decision.DecisionResult;
        command.Parameters.Add(resultParam);

        var dateParam = command.CreateParameter();
        dateParam.ParameterName = "@DecisionDate";
        dateParam.Value = decision.DecisionDate;
        command.Parameters.Add(dateParam);

        var factorsParam = command.CreateParameter();
        factorsParam.ParameterName = "@GeneralFactors";
        factorsParam.Value = (object?)decision.GeneralFactors ?? DBNull.Value;
        command.Parameters.Add(factorsParam);

        var personaParam = command.CreateParameter();
        personaParam.ParameterName = "@PersonaCategory";
        personaParam.Value = (object?)decision.PersonaCategory ?? DBNull.Value;
        command.Parameters.Add(personaParam);

        var explanationParam = command.CreateParameter();
        explanationParam.ParameterName = "@Explanation";
        explanationParam.Value = (object?)decision.Explanation ?? DBNull.Value;
        command.Parameters.Add(explanationParam);

        var createdAtParam = command.CreateParameter();
        createdAtParam.ParameterName = "@CreatedAt";
        createdAtParam.Value = decision.CreatedAt;
        command.Parameters.Add(createdAtParam);
    }

    private Decision MapToDecision(IDataReader reader)
    {
        return new Decision
        {
            Id = reader.GetInt32(reader.GetOrdinal("Id")),
            UserId = reader.GetString(reader.GetOrdinal("UserId")),
            DecisionType = reader.GetString(reader.GetOrdinal("DecisionType")),
            DecisionResult = reader.GetString(reader.GetOrdinal("DecisionResult")),
            DecisionDate = reader.GetDateTime(reader.GetOrdinal("DecisionDate")),
            GeneralFactors = reader.IsDBNull(reader.GetOrdinal("GeneralFactors")) 
                ? null 
                : reader.GetString(reader.GetOrdinal("GeneralFactors")),
            PersonaCategory = reader.IsDBNull(reader.GetOrdinal("PersonaCategory")) 
                ? null 
                : reader.GetString(reader.GetOrdinal("PersonaCategory")),
            Explanation = reader.IsDBNull(reader.GetOrdinal("Explanation")) 
                ? null 
                : reader.GetString(reader.GetOrdinal("Explanation")),
            CreatedAt = reader.GetDateTime(reader.GetOrdinal("CreatedAt"))
        };
    }
}
