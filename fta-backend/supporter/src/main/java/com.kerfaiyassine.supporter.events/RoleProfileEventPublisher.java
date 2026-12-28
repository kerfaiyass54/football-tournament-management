package com.kerfaiyassine.supporter.events;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

/** Publishes role-owned profile changes for the central User Management service. */
@Component
public class RoleProfileEventPublisher {
    private static final Logger log = LoggerFactory.getLogger(RoleProfileEventPublisher.class);
    private final KafkaTemplate<String, String> kafka;
    private final ObjectMapper mapper;
    private final String topic;

    public RoleProfileEventPublisher(
            KafkaTemplate<String, String> kafka,
            ObjectMapper mapper,
            @Value("${app.kafka.identity-profile-topic:identity.user-profile-events}") String topic) {
        this.kafka = kafka;
        this.mapper = mapper;
        this.topic = topic;
    }

    public void publish(String actorReferenceId, String name) {
        if (actorReferenceId == null || actorReferenceId.isBlank() || name == null || name.isBlank()) return;
        Map<String, Object> event = new LinkedHashMap<>();
        event.put("eventId", UUID.randomUUID().toString());
        event.put("eventType", "ROLE_PROFILE_UPSERTED");
        event.put("sourceService", "supporter");
        event.put("actorReferenceId", actorReferenceId);
        event.put("name", name);
        event.put("role", "SUPPORTER");
        event.put("occurredAt", Instant.now().toString());
        try {
            kafka.send(topic, actorReferenceId, mapper.writeValueAsString(event))
                    .whenComplete((result, failure) -> {
                        if (failure != null) {
                            log.error("Failed to publish identity profile for supporter {}", actorReferenceId, failure);
                        }
                    });
        } catch (JsonProcessingException failure) {
            throw new IllegalStateException("Unable to serialize role profile event", failure);
        }
    }
}
