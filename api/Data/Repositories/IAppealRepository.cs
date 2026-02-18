using AFTP.API.Models;

namespace AFTP.API.Data.Repositories;

public interface IAppealRepository
{
    Task<Appeal?> GetByIdAsync(int id);
    Task<Appeal?> GetByTrackingNumberAsync(string trackingNumber);
    Task<List<Appeal>> GetByDecisionIdAsync(int decisionId);
    Task<List<Appeal>> GetByStatusAsync(string status);
    Task<Appeal> CreateAsync(Appeal appeal);
    Task UpdateAsync(Appeal appeal);
    Task<bool> TrackingNumberExistsAsync(string trackingNumber);
}
