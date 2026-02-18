using System.Data;
using AFTP.API.Models;
using Npgsql;

namespace AFTP.API.Data.Repositories;

public class QuestionRepository : IQuestionRepository
{
    private readonly DatabaseContext _dbContext;

    public QuestionRepository(DatabaseContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Question?> GetByIdAsync(int id)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            SELECT Id, DecisionId, UserQuestion, DetailedExplanation, CreatedAt
            FROM Questions
            WHERE Id = @Id";

        var param = command.CreateParameter();
        param.ParameterName = "@Id";
        param.Value = id;
        command.Parameters.Add(param);

        using var reader = await command.ExecuteReaderAsync();
        if (await reader.ReadAsync())
        {
            return MapToQuestion(reader);
        }

        return null;
    }

    public async Task<List<Question>> GetByDecisionIdAsync(int decisionId)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            SELECT Id, DecisionId, UserQuestion, DetailedExplanation, CreatedAt
            FROM Questions
            WHERE DecisionId = @DecisionId
            ORDER BY CreatedAt DESC";

        var param = command.CreateParameter();
        param.ParameterName = "@DecisionId";
        param.Value = decisionId;
        command.Parameters.Add(param);

        var questions = new List<Question>();
        using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            questions.Add(MapToQuestion(reader));
        }

        return questions;
    }

    public async Task<Question> CreateAsync(Question question)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            INSERT INTO Questions (DecisionId, UserQuestion, DetailedExplanation, CreatedAt)
            VALUES (@DecisionId, @UserQuestion, @DetailedExplanation, @CreatedAt)
            RETURNING Id";

        var decisionIdParam = command.CreateParameter();
        decisionIdParam.ParameterName = "@DecisionId";
        decisionIdParam.Value = question.DecisionId;
        command.Parameters.Add(decisionIdParam);

        var userQuestionParam = command.CreateParameter();
        userQuestionParam.ParameterName = "@UserQuestion";
        userQuestionParam.Value = (object?)question.UserQuestion ?? DBNull.Value;
        command.Parameters.Add(userQuestionParam);

        var explanationParam = command.CreateParameter();
        explanationParam.ParameterName = "@DetailedExplanation";
        explanationParam.Value = (object?)question.DetailedExplanation ?? DBNull.Value;
        command.Parameters.Add(explanationParam);

        var createdAtParam = command.CreateParameter();
        createdAtParam.ParameterName = "@CreatedAt";
        createdAtParam.Value = question.CreatedAt;
        command.Parameters.Add(createdAtParam);

        var id = await command.ExecuteScalarAsync();
        question.Id = Convert.ToInt32(id);

        return question;
    }

    public async Task UpdateAsync(Question question)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = @"
            UPDATE Questions
            SET DecisionId = @DecisionId,
                UserQuestion = @UserQuestion,
                DetailedExplanation = @DetailedExplanation
            WHERE Id = @Id";

        var decisionIdParam = command.CreateParameter();
        decisionIdParam.ParameterName = "@DecisionId";
        decisionIdParam.Value = question.DecisionId;
        command.Parameters.Add(decisionIdParam);

        var userQuestionParam = command.CreateParameter();
        userQuestionParam.ParameterName = "@UserQuestion";
        userQuestionParam.Value = (object?)question.UserQuestion ?? DBNull.Value;
        command.Parameters.Add(userQuestionParam);

        var explanationParam = command.CreateParameter();
        explanationParam.ParameterName = "@DetailedExplanation";
        explanationParam.Value = (object?)question.DetailedExplanation ?? DBNull.Value;
        command.Parameters.Add(explanationParam);

        var idParam = command.CreateParameter();
        idParam.ParameterName = "@Id";
        idParam.Value = question.Id;
        command.Parameters.Add(idParam);

        await command.ExecuteNonQueryAsync();
    }

    public async Task DeleteAsync(int id)
    {
        using var connection = (NpgsqlConnection)_dbContext.CreateConnection();
        await connection.OpenAsync();

        var command = (NpgsqlCommand)connection.CreateCommand();
        command.CommandText = "DELETE FROM Questions WHERE Id = @Id";

        var param = command.CreateParameter();
        param.ParameterName = "@Id";
        param.Value = id;
        command.Parameters.Add(param);

        await command.ExecuteNonQueryAsync();
    }

    private Question MapToQuestion(IDataReader reader)
    {
        return new Question
        {
            Id = reader.GetInt32(reader.GetOrdinal("Id")),
            DecisionId = reader.GetInt32(reader.GetOrdinal("DecisionId")),
            UserQuestion = reader.IsDBNull(reader.GetOrdinal("UserQuestion"))
                ? null
                : reader.GetString(reader.GetOrdinal("UserQuestion")),
            DetailedExplanation = reader.IsDBNull(reader.GetOrdinal("DetailedExplanation"))
                ? null
                : reader.GetString(reader.GetOrdinal("DetailedExplanation")),
            CreatedAt = reader.GetDateTime(reader.GetOrdinal("CreatedAt"))
        };
    }
}
