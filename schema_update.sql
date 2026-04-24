-- kidlink/infra/schema_update.sql
-- Adds password_hash to parents table (for direct auth alongside Cognito)

ALTER TABLE parents ADD COLUMN IF NOT EXISTS password_hash TEXT;

-- Index for fast username lookup on kid login
CREATE INDEX IF NOT EXISTS idx_kid_username ON kid_accounts(username);

-- Index for fast parent email lookup
CREATE INDEX IF NOT EXISTS idx_parent_email ON parents(email);

-- Index for safety events
CREATE INDEX IF NOT EXISTS idx_safety_kid ON safety_events(kid_id, created_at DESC);

-- Index for stories ranking
CREATE INDEX IF NOT EXISTS idx_stories_rank ON stories(community_id, rank_score DESC) WHERE is_deleted = FALSE;
