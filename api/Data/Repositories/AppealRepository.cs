using System.Data;
using AFTP.API.Models;
using Npgsql;

namespace AFTP.API.Data.Repositories;

public class AppealRepository : IAppealRepository
{
    private readonly DatabaseContext _dbContext;

    public AppealRepository(DatabaseContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Appeal?> GetByIdAsync(int id)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            SELECT Id, DecisionId, AppealTrackingNumber, UserExplanation, AdditionalContext,
                   Status, ReviewerId, ReviewDate, ReviewRationale, GuidanceProvided,
                   CreatedAt, ResolvedAt
            FROM Appeals
            WHERE Id = @Id";

        var param = command.CreateParameter();
        param.ParameterName = "@Id";
        param.Value = id;
        command.Parameters.Add(param);

        using var reader = await command.ExecuteReaderAsync();
        if (await reader.ReadAsync())
        {
            return MapToAppeal(reader);
        }

        return null;
    }

    public async Task<Appeal?> GetByTrackingNumberAsync(string trackingNumber)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            SELECT Id, DecisionId, AppealTrackingNumber, UserExplanation, AdditionalContext,
                   Status, ReviewerId, ReviewDate, ReviewRationale, GuidanceProvided,
                   CreatedAt, ResolvedAt
            FROM Appeals
            WHERE AppealTrackingNumber = @TrackingNumber";

        var param = command.CreateParameter();
        param.ParameterName = "@TrackingNumber";
        param.Value = trackingNumber;
        command.Parameters.Add(param);

        using var reader = await command.ExecuteReaderAsync();
        if (await reader.ReadAsync())
        {
            return MapToAppeal(reader);
        }

        return null;
    }

    public async Task<List<Appeal>> GetByDecisionIdAsync(int decisionId)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            SELECT Id, DecisionId, AppealTrackingNumber, UserExplanation, AdditionalContext,
                   Status, ReviewerId, ReviewDate, ReviewRationale, GuidanceProvided,
                   CreatedAt, ResolvedAt
            FROM Appeals
            WHERE DecisionId = @DecisionId
            ORDER BY CreatedAt DESC";

        var param = command.CreateParameter();
        param.ParameterName = "@DecisionId";
        param.Value = decisionId;
        command.Parameters.Add(param);

        var appeals = new List<Appeal>();
        using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            appeals.Add(MapToAppeal(reader));
        }

        return appeals;
    }

    public async Task<List<Appeal>> GetByStatusAsync(string status)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            SELECT Id, DecisionId, AppealTrackingNumber, UserExplanation, AdditionalContext,
                   Status, ReviewerId, ReviewDate, ReviewRationale, GuidanceProvided,
                   CreatedAt, ResolvedAt
            FROM Appeals
            WHERE Status = @Status
            ORDER BY CreatedAt DESC";

        var param = command.CreateParameter();
        param.ParameterName = "@Status";
        param.Value = status;
        command.Parameters.Add(param);

        var appeals = new List<Appeal>();
        using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            appeals.Add(MapToAppeal(reader));
        }

        return appeals;
    }

    public async Task<Appeal> CreateAsync(Appeal appeal)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            INSERT INTO Appeals (DecisionId, AppealTrackingNumber, UserExplanation, AdditionalContext,
                                Status, ReviewerId, ReviewDate, ReviewRationale, GuidanceProvided,
                                CreatedAt, ResolvedAt)
            VALUES (@DecisionId, @AppealTrackingNumber, @UserExplanation, @AdditionalContext,
                    @Status, @ReviewerId, @ReviewDate, @ReviewRationale, @GuidanceProvided,
                    @CreatedAt, @ResolvedAt)
            RETURNING Id";

        AddParameters(command, appeal);

        var id = await command.ExecuteScalarAsync();
        appeal.Id = Convert.ToInt32(id);

        return appeal;
    }

    public async Task UpdateAsync(Appeal appeal)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            UPDATE Appeals
            SET DecisionId = @DecisionId,
                AppealTrackingNumber = @AppealTrackingNumber,
                UserExplanation = @UserExplanation,
                AdditionalContext = @AdditionalContext,
                Status = @Status,
                ReviewerId = @ReviewerId,
                ReviewDate = @ReviewDate,
                ReviewRationale = @ReviewRationale,
                GuidanceProvided = @GuidanceProvided,
                ResolvedAt = @ResolvedAt
            WHERE Id = @Id";

        AddParameters(command, appeal);

        var idParam = command.CreateParameter();
        idParam.ParameterName = "@Id";
        idParam.Value = appeal.Id;
        command.Parameters.Add(idParam);

        await command.ExecuteNonQueryAsync();
    }

    public async Task<bool> TrackingNumberExistsAsync(string trackingNumber)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = "SELECT COUNT(*) FROM Appeals WHERE AppealTrackingNumber = @TrackingNumber";

        var param = command.CreateParameter();
        param.ParameterName = "@TrackingNumber";
        param.Value = trackingNumber;
        command.Parameters.Add(param);

        var count = await command.ExecuteScalarAsync();
        return Convert.ToInt32(count) > 0;
    }

    private void AddParameters(IDbCommand command, Appeal appeal)
    {
        var decisionIdParam = command.CreateParameter();
        decisionIdParam.ParameterName = "@DecisionId";
        decisionIdParam.Value = appeal.DecisionId;
        command.Parameters.Add(decisionIdParam);

        var trackingParam = command.CreateParameter();
        trackingParam.ParameterName = "@AppealTrackingNumber";
        trackingParam.Value = appeal.AppealTrackingNumber;
        command.Parameters.Add(trackingParam);

        var userExplanationParam = command.CreateParameter();
        userExplanationParam.ParameterName = "@UserExplanation";
        userExplanationParam.Value = (object?)appeal.UserExplanation ?? DBNull.Value;
        command.Parameters.Add(userExplanationParam);

        var contextParam = command.CreateParameter();
        contextParam.ParameterName = "@AdditionalContext";
        contextParam.Value = (object?)appeal.AdditionalContext ?? DBNull.Value;
        command.Parameters.Add(contextParam);

        var statusParam = command.CreateParameter();
        statusParam.ParameterName = "@Status";
        statusParam.Value = appeal.Status;
        command.Parameters.Add(statusParam);

        var reviewerParam = command.CreateParameter();
        reviewerParam.ParameterName = "@ReviewerId";
        reviewerParam.Value = (object?)appeal.ReviewerId ?? DBNull.Value;
        command.Parameters.Add(reviewerParam);

        var reviewDateParam = command.CreateParameter();
        reviewDateParam.ParameterName = "@ReviewDate";
        reviewDateParam.Value = (object?)appeal.ReviewDate ?? DBNull.Value;
        command.Parameters.Add(reviewDateParam);

        var rationaleParam = command.CreateParameter();
        rationaleParam.ParameterName = "@ReviewRationale";
        rationaleParam.Value = (object?)appeal.ReviewRationale ?? DBNull.Value;
        command.Parameters.Add(rationaleParam);

        var guidanceParam = command.CreateParameter();
        guidanceParam.ParameterName = "@GuidanceProvided";
        guidanceParam.Value = (object?)appeal.GuidanceProvided ?? DBNull.Value;
        command.Parameters.Add(guidanceParam);

        var createdAtParam = command.CreateParameter();
        createdAtParam.ParameterName = "@CreatedAt";
        createdAtParam.Value = appeal.CreatedAt;
        command.Parameters.Add(createdAtParam);

        var resolvedAtParam = command.CreateParameter();
        resolvedAtParam.ParameterName = "@ResolvedAt";
        resolvedAtParam.Value = (object?)appeal.ResolvedAt ?? DBNull.Value;
        command.Parameters.Add(resolvedAtParam);
    }

    private Appeal MapToAppeal(IDataReader reader)
    {
        return new Appeal
        {
            Id = reader.GetInt32(reader.GetOrdinal("Id")),
            DecisionId = reader.GetInt32(reader.GetOrdinal("DecisionId")),
            AppealTrackingNumber = reader.GetString(reader.GetOrdinal("AppealTrackingNumber")),
            UserExplanation = reader.IsDBNull(reader.GetOrdinal("UserExplanation"))
                ? null
                : reader.GetString(reader.GetOrdinal("UserExplanation")),
            AdditionalContext = reader.IsDBNull(reader.GetOrdinal("AdditionalContext"))
                ? null
                : reader.GetString(reader.GetOrdinal("AdditionalContext")),
            Status = reader.GetString(reader.GetOrdinal("Status")),
            ReviewerId = reader.IsDBNull(reader.GetOrdinal("ReviewerId"))
                ? null
                : reader.GetString(reader.GetOrdinal("ReviewerId")),
            ReviewDate = reader.IsDBNull(reader.GetOrdinal("ReviewDate"))
                ? null
                : reader.GetDateTime(reader.GetOrdinal("ReviewDate")),
            ReviewRationale = reader.IsDBNull(reader.GetOrdinal("ReviewRationale"))
                ? null
                : reader.GetString(reader.GetOrdinal("ReviewRationale")),
            GuidanceProvided = reader.IsDBNull(reader.GetOrdinal("GuidanceProvided"))
                ? null
                : reader.GetString(reader.GetOrdinal("GuidanceProvided")),
            CreatedAt = reader.GetDateTime(reader.GetOrdinal("CreatedAt")),
            ResolvedAt = reader.IsDBNull(reader.GetOrdinal("ResolvedAt"))
                ? null
                : reader.GetDateTime(reader.GetOrdinal("ResolvedAt"))
        };
    }
}
