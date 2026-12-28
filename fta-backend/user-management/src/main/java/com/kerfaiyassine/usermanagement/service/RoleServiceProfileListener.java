package com.kerfaiyassine.usermanagement.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.NoSuchElementException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class RoleServiceProfileListener {
    private static final Logger log = LoggerFactory.getLogger(RoleServiceProfileListener.class);
    private final ObjectMapper mapper;
    private final UserAccountService users;
    private final KafkaInfrastructureVerifier kafkaVerifier;
    private final String topic;

    public RoleServiceProfileListener(
            ObjectMapper mapper,
            UserAccountService users,
            KafkaInfrastructureVerifier kafkaVerifier,
            @Value("${app.kafka.user-profile-topic:identity.user-profile-events}") String topic) {
        this.mapper = mapper;
        this.users = users;
        this.kafkaVerifier = kafkaVerifier;
        this.topic = topic;
    }

    @KafkaListener(
            topics = "${app.kafka.user-profile-topic:identity.user-profile-events}",
            groupId = "${spring.application.name}-role-profile-consumer")
    public void consume(String payload) throws Exception {
        // Receiving this callback proves a record reached the consumer; this admin
        // check additionally verifies broker connectivity and topic metadata.
        kafkaVerifier.verifyTopic(topic);

        JsonNode event = mapper.readTree(payload);
        if (event == null || event.isNull() || !event.isObject()) {
            throw new IllegalArgumentException("Role profile event must be a JSON object");
        }
        String eventId = event.path("eventId").asText("");
        if (eventId.isBlank()) throw new IllegalArgumentException("Role profile eventId is required");

        String sourceService = event.path("sourceService").asText("");
        String actorReferenceId = event.path("actorReferenceId").asText("");
        String name = event.path("name").asText("");
        String role = event.path("role").asText("");

        try {
            users.synchronizeRoleServiceProfile(sourceService, actorReferenceId, name, role);
            log.info("Reconciled identity event {} for {}:{}", eventId, role, actorReferenceId);
        } catch (NoSuchElementException missingEverywhere) {
            // Role-domain services do not own login email/credentials. Keep this event
            // visible for operations rather than inventing an account from a name.
            log.warn("Cannot provision identity from role profile event {}: {}",
                    eventId, missingEverywhere.getMessage());
        }
    }
}
