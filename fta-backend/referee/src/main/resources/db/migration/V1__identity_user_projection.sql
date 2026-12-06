CREATE TABLE identity_user_projection (
    keycloak_id VARCHAR(64) PRIMARY KEY,
    username VARCHAR(120) NOT NULL,
    email VARCHAR(254),
    first_name VARCHAR(120),
    last_name VARCHAR(120),
    actor_type VARCHAR(40),
    actor_reference_id VARCHAR(120),
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    roles JSONB NOT NULL DEFAULT '[]'::jsonb,
    version BIGINT NOT NULL,
    event_id VARCHAR(64) NOT NULL,
    event_type VARCHAR(80) NOT NULL,
    occurred_at TIMESTAMPTZ NOT NULL,
    deleted_at TIMESTAMPTZ,
    synchronized_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_identity_user_projection_actor
    ON identity_user_projection(actor_type, actor_reference_id);
