CREATE TABLE pending_role_profile_events (
    id BIGSERIAL PRIMARY KEY,
    event_id VARCHAR(120) NOT NULL UNIQUE,
    source_service VARCHAR(40) NOT NULL,
    actor_reference_id VARCHAR(120) NOT NULL,
    actor_role VARCHAR(40) NOT NULL,
    display_name VARCHAR(200) NOT NULL,
    payload TEXT NOT NULL,
    received_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    attempts INTEGER NOT NULL DEFAULT 0,
    last_error TEXT,
    processed_at TIMESTAMPTZ
);
CREATE INDEX idx_pending_role_profile_events_pending
    ON pending_role_profile_events(received_at)
    WHERE processed_at IS NULL;
