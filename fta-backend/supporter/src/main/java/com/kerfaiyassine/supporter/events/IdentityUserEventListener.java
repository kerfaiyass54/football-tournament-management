package com.kerfaiyassine.supporter.events;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.util.List;
import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class IdentityUserEventListener {
    private static final String COLLECTION = "identity_user_projection";
    private final MongoTemplate mongo;
    private final ObjectMapper mapper;

    public IdentityUserEventListener(MongoTemplate mongo, ObjectMapper mapper) {
        this.mongo = mongo;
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

        Query query = Query.query(Criteria.where("_id").is(keycloakId));
        Document existing = mongo.findOne(query, Document.class, COLLECTION);
        long version = event.path("version").asLong(1);
        if (existing != null && ((Number) existing.getOrDefault("version", 0L)).longValue() >= version) {
            return;
        }

        List<String> roles = event.path("roles").isArray()
                ? mapper.convertValue(event.path("roles"), new TypeReference<List<String>>() {})
                : List.of();
        Document projection = new Document("_id", keycloakId)
                .append("keycloakId", keycloakId)
                .append("username", username)
                .append("email", nullableText(event, "email"))
                .append("firstName", nullableText(event, "firstName"))
                .append("lastName", nullableText(event, "lastName"))
                .append("actorType", nullableText(event, "actorType"))
                .append("actorReferenceId", nullableText(event, "actorReferenceId"))
                .append("enabled", event.path("enabled").asBoolean(false))
                .append("emailVerified", event.path("emailVerified").asBoolean(false))
                .append("roles", roles)
                .append("version", version)
                .append("eventId", event.path("eventId").asText())
                .append("eventType", event.path("eventType").asText("USER_UPDATED"))
                .append("occurredAt", timestamp(event, "occurredAt"))
                .append("deletedAt", timestamp(event, "deletedAt"))
                .append("synchronizedAt", Instant.now().toString());

        if (existing == null) mongo.insert(projection, COLLECTION);
        else mongo.save(projection, COLLECTION);
    }

    private String nullableText(JsonNode node, String field) {
        JsonNode value = node.get(field);
        return value == null || value.isNull() ? null : value.asText();
    }

    private String timestamp(JsonNode node, String field) {
        String value = nullableText(node, field);
        return value == null || value.isBlank() ? null : Instant.parse(value).toString();
    }
}