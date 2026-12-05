-- Persist Builder-to-Stadium and Builder-to-Field links as IDs only.
CREATE TABLE IF NOT EXISTS builder_stadium_links (
    builder_id INTEGER NOT NULL,
    stadium_id VARCHAR(255) NOT NULL,
    PRIMARY KEY (builder_id, stadium_id)
);

CREATE TABLE IF NOT EXISTS builder_field_links (
    builder_id INTEGER NOT NULL,
    field_id VARCHAR(255) NOT NULL,
    PRIMARY KEY (builder_id, field_id)
);

CREATE INDEX IF NOT EXISTS idx_builder_stadium_links_stadium_id
    ON builder_stadium_links (stadium_id);

CREATE INDEX IF NOT EXISTS idx_builder_field_links_field_id
    ON builder_field_links (field_id);
