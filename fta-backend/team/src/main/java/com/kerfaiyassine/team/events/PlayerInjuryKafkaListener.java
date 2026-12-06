package com.kerfaiyassine.team.events;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.bson.Document;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class PlayerInjuryKafkaListener {
    private static final Logger log = LoggerFactory.getLogger(PlayerInjuryKafkaListener.class);
    private final ObjectMapper objectMapper;
    private final ApplicationEventPublisher applicationEvents;
    private final MongoTemplate mongoTemplate;

    public PlayerInjuryKafkaListener(
            ObjectMapper objectMapper, ApplicationEventPublisher applicationEvents, MongoTemplate mongoTemplate) {
        this.objectMapper = objectMapper;
        this.applicationEvents = applicationEvents;
        this.mongoTemplate = mongoTemplate;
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
            String eventType = payload.path("eventType").asText("UNKNOWN");
            String injuryId = payload.path("injuryId").asText();
            if ("INJURY_REMOVED".equals(eventType)) {
                mongoTemplate.remove(Query.query(Criteria.where("_id").is(injuryId)), "team_player_injuries");
            } else if (payload.hasNonNull("injuryId")) {
                Document injury = Document.parse(payload.toString());
                injury.put("_id", injuryId);
                mongoTemplate.save(injury, "team_player_injuries");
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
