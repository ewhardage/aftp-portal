using Npgsql;
using System.Data;

namespace AFTP.API.Data;

public class DatabaseContext
{
    private readonly string _connectionString;

    public DatabaseContext(IConfiguration configuration)
    {
        _connectionString = configuration.GetConnectionString("DefaultConnection") 
            ?? throw new InvalidOperationException("Database connection string is not configured.");
        
        // Log connection string (mask password for security)
        var maskedConnection = _connectionString.Contains("Password=") 
            ? _connectionString.Substring(0, _connectionString.IndexOf("Password=")) + "Password=***"
            : _connectionString;
        Console.WriteLine($"Database connection string: {maskedConnection}");
        
        // Ensure database exists and initialize schema
        InitializeDatabase();
    }

    public IDbConnection CreateConnection()
    {
        return new NpgsqlConnection(_connectionString);
    }

    private void InitializeDatabase()
    {
        try
        {
            using var connection = CreateConnection();
            connection.Open();

            // Check if tables already exist (PostgreSQL)
            var checkCommand = connection.CreateCommand();
            checkCommand.CommandText = "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'Decisions')";
            var tableExists = (bool)(checkCommand.ExecuteScalar() ?? false);
            
            Console.WriteLine($"Database initialization: Tables exist = {tableExists}");
            Console.WriteLine($"AppContext.BaseDirectory: {AppContext.BaseDirectory}");
            Console.WriteLine($"Directory.GetCurrentDirectory(): {Directory.GetCurrentDirectory()}");
            
            if (tableExists)
            {
                Console.WriteLine("Database tables already exist, skipping schema initialization.");
                return;
            }

            // Create tables if they don't exist
            // Try multiple possible paths for schema.sql
            var possiblePaths = new[]
            {
                Path.Combine(AppContext.BaseDirectory, "Data", "schema.sql"), // When running from bin folder
                Path.Combine(Directory.GetCurrentDirectory(), "Data", "schema.sql"), // When running from api folder
                Path.GetFullPath("Data/schema.sql") // Relative path
            };

            string? schema = null;
            string? usedPath = null;
            Console.WriteLine("Searching for schema.sql...");
            foreach (var path in possiblePaths)
            {
                var fullPath = Path.GetFullPath(path);
                var exists = File.Exists(fullPath);
                Console.WriteLine($"  Checking: {fullPath} (exists: {exists})");
                if (exists)
                {
                    schema = File.ReadAllText(fullPath);
                    usedPath = fullPath;
                    Console.WriteLine($"Found schema.sql at: {usedPath}");
                    break;
                }
            }

            if (schema == null)
            {
                Console.WriteLine("ERROR: schema.sql not found. Tried paths:");
                foreach (var path in possiblePaths)
                {
                    var fullPath = Path.GetFullPath(path);
                    Console.WriteLine($"  - {fullPath} (exists: {File.Exists(fullPath)})");
                }
                return;
            }

            // Execute schema statements one by one
            // Remove comments and split by semicolon, but preserve multi-line statements
            var lines = schema.Split('\n');
            var currentStatement = new System.Text.StringBuilder();
            int executedCount = 0;
            
            foreach (var line in lines)
            {
                var trimmedLine = line.Trim();
                
                // Skip comment lines
                if (trimmedLine.StartsWith("--") || string.IsNullOrWhiteSpace(trimmedLine))
                {
                    continue;
                }
                
                currentStatement.AppendLine(trimmedLine);
                
                // If line ends with semicolon, execute the statement
                if (trimmedLine.EndsWith(";"))
                {
                    var statement = currentStatement.ToString().Trim();
                    if (!string.IsNullOrWhiteSpace(statement) && statement.Length > 1)
                    {
                        var command = connection.CreateCommand();
                        command.CommandText = statement;
                        try
                        {
                            command.ExecuteNonQuery();
                            executedCount++;
                        }
                        catch (Exception ex)
                        {
                            // Ignore "already exists" errors
                            if (!ex.Message.Contains("already exists", StringComparison.OrdinalIgnoreCase) &&
                                !ex.Message.Contains("duplicate", StringComparison.OrdinalIgnoreCase) &&
                                !ex.Message.Contains("42P07", StringComparison.OrdinalIgnoreCase))
                            {
                                Console.WriteLine($"Warning executing SQL: {ex.Message}");
                                Console.WriteLine($"Statement: {statement.Substring(0, Math.Min(100, statement.Length))}...");
                            }
                        }
                    }
                    currentStatement.Clear();
                }
            }
            
            Console.WriteLine($"Database schema initialized. Executed {executedCount} statements.");
        }
        catch (Exception ex)
        {
            // Log error but don't fail initialization
            Console.WriteLine($"Database initialization error: {ex.Message}");
            Console.WriteLine($"Stack trace: {ex.StackTrace}");
        }
    }
}
