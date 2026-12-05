package com.kerfaiyassine.team.events;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class PlayerEventsKafkaListener {
    private static final String COLLECTION = "team_player_snapshots";
    private final ObjectMapper objectMapper;
    private final MongoTemplate mongoTemplate;

    public PlayerEventsKafkaListener(ObjectMapper objectMapper, MongoTemplate mongoTemplate) {
        this.objectMapper = objectMapper;
        this.mongoTemplate = mongoTemplate;
    }

    @KafkaListener(topics = "${app.kafka.topics.player-events:player.events}", groupId = "fta-team-player-snapshots")
    public void onPlayerEvent(String message) {
        try {
            JsonNode event = objectMapper.readTree(message);
            if (!event.hasNonNull("playerId") || !event.hasNonNull("eventType")) {
                throw new IllegalArgumentException("Player event requires playerId and eventType");
            }
            String playerId = event.path("playerId").asText();
            String eventType = event.path("eventType").asText();
            if ("PLAYER_DELETED".equals(eventType)) {
                mongoTemplate.remove(Query.query(Criteria.where("_id").is(playerId)), COLLECTION);
                return;
            }
            if (!event.hasNonNull("teamId")) {
                mongoTemplate.remove(Query.query(Criteria.where("_id").is(playerId)), COLLECTION);
                return;
            }
            Document snapshot = Document.parse(event.toString());
            snapshot.remove("eventId");
            snapshot.remove("eventType");
            snapshot.put("_id", playerId);
            snapshot.put("playerId", playerId);
            snapshot.put("id", playerId);
            mongoTemplate.save(snapshot, COLLECTION);
        } catch (Exception exception) {
            throw new IllegalArgumentException("Could not process player event", exception);
        }
    }
}
