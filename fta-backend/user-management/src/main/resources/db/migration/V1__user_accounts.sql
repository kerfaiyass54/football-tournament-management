CREATE TABLE user_accounts (
    id BIGSERIAL PRIMARY KEY,
    keycloak_id VARCHAR(64) NOT NULL UNIQUE,
    username VARCHAR(120) NOT NULL UNIQUE,
    email VARCHAR(254) NOT NULL UNIQUE,
    first_name VARCHAR(120),
    last_name VARCHAR(120),
    actor_type VARCHAR(40),
    actor_reference_id VARCHAR(120),
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    roles TEXT NOT NULL DEFAULT '[]',
    version BIGINT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ
);
CREATE INDEX idx_user_accounts_actor ON user_accounts(actor_type, actor_reference_id);
CREATE INDEX idx_user_accounts_active ON user_accounts(enabled) WHERE deleted_at IS NULL;

CREATE TABLE user_event_outbox (
    id UUID PRIMARY KEY,
    aggregate_id VARCHAR(64) NOT NULL,
    event_type VARCHAR(80) NOT NULL,
    payload TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    published_at TIMESTAMPTZ,
    attempts INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX idx_user_event_outbox_pending ON user_event_outbox(created_at) WHERE published_at IS NULL;