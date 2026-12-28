package com.kerfaiyassine.usermanagement.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.util.NoSuchElementException;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class RoleServiceProfileListener {
    private static final Logger log = LoggerFactory.getLogger(RoleServiceProfileListener.class);
    private final ObjectMapper mapper;
    private final UserAccountService users;

    public RoleServiceProfileListener(ObjectMapper mapper, UserAccountService users) {
        this.mapper = mapper;
        this.users = users;
    }

    @KafkaListener(
            topics = "${app.kafka.user-profile-topic:identity.user-profile-events}",
            groupId = "${spring.application.name}-role-profile-consumer")
    public void consume(String payload) throws Exception {
        JsonNode event = mapper.readTree(payload);
        if (event == null || event.isNull()) {
            throw new IllegalArgumentException("Empty role profile event");
        }
        try {
            users.applyRoleServiceProfile(
                    event.path("sourceService").asText(),
                    event.path("actorReferenceId").asText(),
                    event.path("name").asText(),
                    event.path("role").asText());
        } catch (NoSuchElementException missingIdentity) {
            log.warn("Received role profile for an account not yet provisioned: {}:{}",
                    event.path("role").asText(), event.path("actorReferenceId").asText());
        }
    }
}
