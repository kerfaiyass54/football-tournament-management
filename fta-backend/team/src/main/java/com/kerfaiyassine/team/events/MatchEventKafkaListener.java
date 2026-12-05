package com.kerfaiyassine.team.events;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class MatchEventKafkaListener {
    private static final String COLLECTION = "team_match_events";
    private final MongoTemplate mongoTemplate;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = "match.events.raw", groupId = "fta-team-match-event-history")
    public void consume(String payload) {
        try {
            JsonNode event = objectMapper.readTree(payload);
            String eventId = event.path("eventId").asText();
            if (eventId.isBlank()) return;
            Document record = Document.parse(payload);
            record.put("_id", eventId);
            mongoTemplate.save(record, COLLECTION);
        } catch (Exception exception) {
            log.error("Could not persist match event history: {}", exception.getMessage());
        }
    }
}
