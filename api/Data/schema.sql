-- AFTP Portal Database Schema
-- PostgreSQL Database

-- Decisions Table
CREATE TABLE IF NOT EXISTS Decisions (
    Id SERIAL PRIMARY KEY,
    UserId VARCHAR(255) NOT NULL,
    DecisionType VARCHAR(100) NOT NULL,  -- 'Access', 'Priority', 'Service', etc.
    DecisionResult VARCHAR(100) NOT NULL, -- 'Granted', 'Denied', 'Prioritized', etc.
    DecisionDate TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    GeneralFactors TEXT,          -- JSON array of general factors considered
    PersonaCategory VARCHAR(100),         -- 'High Engagement', 'Active User', etc.
    Explanation TEXT,             -- General explanation using approved terms
    CreatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Questions Table
CREATE TABLE IF NOT EXISTS Questions (
    Id SERIAL PRIMARY KEY,
    DecisionId INTEGER NOT NULL,
    UserQuestion TEXT,
    DetailedExplanation TEXT,     -- More detailed general explanation
    CreatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (DecisionId) REFERENCES Decisions(Id) ON DELETE CASCADE
);

-- Appeals Table
CREATE TABLE IF NOT EXISTS Appeals (
    Id SERIAL PRIMARY KEY,
    DecisionId INTEGER NOT NULL,
    AppealTrackingNumber VARCHAR(100) UNIQUE NOT NULL,
    UserExplanation TEXT,
    AdditionalContext TEXT,
    Status VARCHAR(50) NOT NULL DEFAULT 'Pending', -- 'Pending', 'Approved', 'Denied'
    ReviewerId VARCHAR(255),
    ReviewDate TIMESTAMP,
    ReviewRationale TEXT,         -- General terms explanation
    GuidanceProvided TEXT,        -- Actionable guidance in general terms
    CreatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ResolvedAt TIMESTAMP,
    FOREIGN KEY (DecisionId) REFERENCES Decisions(Id) ON DELETE CASCADE
);

-- AuditTrails Table
CREATE TABLE IF NOT EXISTS AuditTrails (
    Id SERIAL PRIMARY KEY,
    EntityType VARCHAR(50) NOT NULL,     -- 'Decision', 'Appeal', 'Question'
    EntityId INTEGER NOT NULL,
    Action VARCHAR(50) NOT NULL,         -- 'Created', 'Reviewed', 'Resolved', etc.
    GeneralFactors TEXT,          -- JSON array of general factors
    Explanation TEXT,             -- General terms explanation
    ReviewerId VARCHAR(255),
    CreatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Metrics Table
CREATE TABLE IF NOT EXISTS Metrics (
    Id SERIAL PRIMARY KEY,
    MetricType VARCHAR(100) NOT NULL,    -- 'UserTrust', 'Sentiment', 'Appeals', etc.
    MetricValue DOUBLE PRECISION,
    MeasurementDate TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Notes TEXT
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_decisions_userid ON Decisions(UserId);
CREATE INDEX IF NOT EXISTS idx_decisions_date ON Decisions(DecisionDate);
CREATE INDEX IF NOT EXISTS idx_appeals_tracking ON Appeals(AppealTrackingNumber);
CREATE INDEX IF NOT EXISTS idx_appeals_status ON Appeals(Status);
CREATE INDEX IF NOT EXISTS idx_audittrails_entity ON AuditTrails(EntityType, EntityId);
CREATE INDEX IF NOT EXISTS idx_metrics_type_date ON Metrics(MetricType, MeasurementDate);
