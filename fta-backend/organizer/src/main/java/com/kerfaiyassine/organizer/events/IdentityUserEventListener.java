package com.kerfaiyassine.organizer.events;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.sql.Timestamp;
import java.time.Instant;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class IdentityUserEventListener {
    private final JdbcTemplate jdbc;
    private final ObjectMapper mapper;

    public IdentityUserEventListener(JdbcTemplate jdbc, ObjectMapper mapper) {
        this.jdbc = jdbc;
        this.mapper = mapper;
    }

    @KafkaListener(
        topics = "${app.kafka.topics.identity-users:identity.user-events}",
        groupId = "${spring.application.name}-identity-projection")
    public void consume(String payload) throws Exception {
        JsonNode event = mapper.readTree(payload);
        String keycloakId = event.path("keycloakId").asText();
        String username = event.path("username").asText();
        if (keycloakId.isBlank() || username.isBlank()) return;

        String roles = event.path("roles").isArray() ? event.path("roles").toString() : "[]";
        jdbc.update("""
            INSERT INTO identity_user_projection (
                keycloak_id, username, email, first_name, last_name,
                actor_type, actor_reference_id, enabled, email_verified,
                roles, version, event_id, event_type, occurred_at, deleted_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?::jsonb, ?, ?, ?, ?, ?)
            ON CONFLICT (keycloak_id) DO UPDATE SET
                username = EXCLUDED.username,
                email = EXCLUDED.email,
                first_name = EXCLUDED.first_name,
                last_name = EXCLUDED.last_name,
                actor_type = EXCLUDED.actor_type,
                actor_reference_id = EXCLUDED.actor_reference_id,
                enabled = EXCLUDED.enabled,
                email_verified = EXCLUDED.email_verified,
                roles = EXCLUDED.roles,
                version = EXCLUDED.version,
                event_id = EXCLUDED.event_id,
                event_type = EXCLUDED.event_type,
                occurred_at = EXCLUDED.occurred_at,
                deleted_at = EXCLUDED.deleted_at,
                synchronized_at = CURRENT_TIMESTAMP
            WHERE identity_user_projection.version < EXCLUDED.version
            """,
            keycloakId,
            username,
            nullableText(event, "email"),
            nullableText(event, "firstName"),
            nullableText(event, "lastName"),
            nullableText(event, "actorType"),
            nullableText(event, "actorReferenceId"),
            event.path("enabled").asBoolean(false),
            event.path("emailVerified").asBoolean(false),
            roles,
            event.path("version").asLong(1),
            event.path("eventId").asText(),
            event.path("eventType").asText("USER_UPDATED"),
            timestamp(event.path("occurredAt")),
            timestamp(event.path("deletedAt")));
    }

    private String nullableText(JsonNode node, String field) {
        JsonNode value = node.get(field);
        return value == null || value.isNull() ? null : value.asText();
    }

    private Timestamp timestamp(JsonNode value) {
        if (value == null || value.isNull() || value.asText().isBlank()) return null;
        return Timestamp.from(Instant.parse(value.asText()));
    }
}