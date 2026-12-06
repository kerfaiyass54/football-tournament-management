package com.kerfaiyassine.manager.events;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class PlayerInjuryKafkaListener {
    private static final Logger log = LoggerFactory.getLogger(PlayerInjuryKafkaListener.class);
    private final ObjectMapper objectMapper;
    private final ApplicationEventPublisher applicationEvents;

    public PlayerInjuryKafkaListener(ObjectMapper objectMapper, ApplicationEventPublisher applicationEvents) {
        this.objectMapper = objectMapper;
        this.applicationEvents = applicationEvents;
    }

    @KafkaListener(
            topics = "${app.kafka.topics.player-injuries:player.injuries.events}",
            groupId = "${spring.kafka.consumer.group-id}")
    public void onPlayerInjury(String message) {
        try {
            JsonNode payload = objectMapper.readTree(message);
            if (!payload.hasNonNull("eventId") || !payload.hasNonNull("playerId")) {
                log.warn("Ignoring malformed player injury event");
                return;
            }
            applicationEvents.publishEvent(new PlayerInjuryChangedEvent(payload));
            log.info(
                    "Accepted {} for player {}",
                    payload.path("eventType").asText("UNKNOWN"),
                    payload.path("playerId").asText());
        } catch (Exception exception) {
            log.error("Could not process player injury event", exception);
            throw new IllegalArgumentException("Invalid player injury event payload", exception);
        }
    }
}
