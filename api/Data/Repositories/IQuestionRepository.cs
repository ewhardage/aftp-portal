using AFTP.API.Models;

namespace AFTP.API.Data.Repositories;

public interface IQuestionRepository
{
    Task<Question?> GetByIdAsync(int id);
    Task<List<Question>> GetByDecisionIdAsync(int decisionId);
    Task<Question> CreateAsync(Question question);
    Task UpdateAsync(Question question);
    Task DeleteAsync(int id);
}
