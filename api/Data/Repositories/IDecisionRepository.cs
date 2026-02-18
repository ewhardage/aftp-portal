using AFTP.API.Models;

namespace AFTP.API.Data.Repositories;

public interface IDecisionRepository
{
    Task<Decision?> GetByIdAsync(int id);
    Task<Decision?> GetByUserIdAsync(string userId);
    Task<List<Decision>> GetByUserIdAndDateRangeAsync(string userId, DateTime startDate, DateTime endDate);
    Task<Decision> CreateAsync(Decision decision);
    Task UpdateAsync(Decision decision);
    Task DeleteAsync(int id);
}
