ALTER TABLE injuries
    ADD COLUMN IF NOT EXISTS status VARCHAR(32) NOT NULL DEFAULT 'PENDING_START',
    ADD COLUMN IF NOT EXISTS cure_cost NUMERIC(19, 2) NULL,
    ADD COLUMN IF NOT EXISTS cure_started_at TIMESTAMPTZ NULL;

CREATE INDEX IF NOT EXISTS idx_injuries_status_player
    ON injuries (status, player_id);