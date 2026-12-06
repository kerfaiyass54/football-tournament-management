ALTER TABLE injuries
    ADD COLUMN IF NOT EXISTS source_event_id VARCHAR(128) NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_injuries_source_event_id
    ON injuries (source_event_id)
    WHERE source_event_id IS NOT NULL;