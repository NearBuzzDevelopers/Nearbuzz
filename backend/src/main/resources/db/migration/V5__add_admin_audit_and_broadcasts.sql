-- ==============================================================================
-- NearBuzz - V5 Admin Moderation Audit Logs & Campus Broadcasts
-- Purpose: Persist chronological moderation audit entries and official campus
--          broadcast notices created by platform admins.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS moderation_audit_logs (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id    UUID REFERENCES users(id) ON DELETE SET NULL,
    admin_email VARCHAR(255),
    action_type VARCHAR(40) NOT NULL,
    badge       VARCHAR(80) NOT NULL,
    message     TEXT NOT NULL,
    target_id   UUID,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON moderation_audit_logs(created_at DESC);

CREATE TABLE IF NOT EXISTS campus_broadcasts (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id   UUID REFERENCES users(id) ON DELETE SET NULL,
    title      VARCHAR(255) NOT NULL,
    message    TEXT NOT NULL,
    audience   VARCHAR(80) NOT NULL,
    campus     VARCHAR(120) NOT NULL,
    priority   VARCHAR(30) NOT NULL DEFAULT 'Info',
    active     BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_campus_broadcasts_active_created ON campus_broadcasts(active, created_at DESC);
