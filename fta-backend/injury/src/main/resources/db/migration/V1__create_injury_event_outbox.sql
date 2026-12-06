CREATE TABLE IF NOT EXISTS injury_event_outbox (
    id VARCHAR(36) PRIMARY KEY,
    event_id VARCHAR(36) NOT NULL UNIQUE,
    aggregate_key VARCHAR(64) NOT NULL,
    payload TEXT NOT NULL,
    occurred_at TIMESTAMPTZ NOT NULL,
    published_at TIMESTAMPTZ NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    last_error VARCHAR(1000) NULL
);

CREATE INDEX IF NOT EXISTS idx_injury_outbox_pending
    ON injury_event_outbox (published_at, occurred_at);
