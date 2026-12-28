package com.kerfaiyassine.usermanagement.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class RoleServiceProfileListener {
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
        users.applyRoleServiceProfile(
                event.path("sourceService").asText(),
                event.path("actorReferenceId").asText(),
                event.path("name").asText(),
                event.path("role").asText());
    }
}
