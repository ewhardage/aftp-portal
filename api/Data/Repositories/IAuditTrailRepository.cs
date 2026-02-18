using AFTP.API.Models;

namespace AFTP.API.Data.Repositories;

public interface IAuditTrailRepository
{
    Task<AuditTrail?> GetByIdAsync(int id);
    Task<List<AuditTrail>> GetByEntityAsync(string entityType, int entityId);
    Task<List<AuditTrail>> GetByDateRangeAsync(DateTime startDate, DateTime endDate);
    Task<AuditTrail> CreateAsync(AuditTrail auditTrail);
}
