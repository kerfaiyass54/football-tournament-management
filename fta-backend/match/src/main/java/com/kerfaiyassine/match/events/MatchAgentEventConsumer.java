package com.kerfaiyassine.match.events;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class MatchAgentEventConsumer {
    private final ObjectMapper objectMapper;
    private final MongoTemplate mongoTemplate;

    @KafkaListener(topics = "${app.kafka.topics.match-events-enriched:match.events.enriched}",
            groupId = "${app.kafka.match-enrichment-group:match-service-enrichment}")
    public void consumeEnrichedEvent(String raw) {
        try {
            JsonNode event = objectMapper.readTree(raw);
            String eventId = event.path("eventId").asText();
            if (eventId.isBlank()) return;
            Update update = new Update()
                    .set("agentCategory", event.path("category").asText(null))
                    .set("agentAnalysis", event.path("analysis").asText(null))
                    .set("agentImportance", event.path("importance").asText(null))
                    .set("agentAnalyzedAt", Instant.now());
            mongoTemplate.updateFirst(Query.query(Criteria.where("_id").is(eventId)), update,
                    com.kerfaiyassine.match.entities.MatchEvent.class);
        } catch (JsonProcessingException exception) {
            log.warn("Ignoring malformed match-event enrichment payload", exception);
        }
    }

    @KafkaListener(topics = "${app.kafka.topics.player-ratings:player.ratings.calculated}",
            groupId = "${app.kafka.player-rating-group:match-service-player-ratings}")
    public void consumePlayerRating(String raw) {
        try {
            JsonNode event = objectMapper.readTree(raw);
            String matchId = event.path("matchId").asText();
            String playerId = event.path("playerId").asText();
            if (matchId.isBlank() || playerId.isBlank() || !event.path("predictedRating").isNumber()) return;
            Update update = new Update()
                    .set("predictedRating", event.path("predictedRating").asDouble())
                    .set("ratingModelVersion", event.path("modelVersion").asText(null))
                    .set("agentCalculatedAt", event.hasNonNull("calculatedAt")
                            ? Instant.parse(event.path("calculatedAt").asText()) : Instant.now());
            var result = mongoTemplate.updateFirst(
                    Query.query(Criteria.where("matchId").is(matchId).and("playerId").is(playerId)),
                    update, com.kerfaiyassine.match.entities.Participation.class);
            if (result.getMatchedCount() == 0) {
                log.debug("Player rating arrived before participation {} / {}", matchId, playerId);
            }
        } catch (JsonProcessingException exception) {
            log.warn("Ignoring malformed player-rating event payload", exception);
        }
    }
}