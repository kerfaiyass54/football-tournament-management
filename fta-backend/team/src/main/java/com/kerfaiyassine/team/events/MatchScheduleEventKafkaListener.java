package com.kerfaiyassine.team.events;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mongodb.client.result.DeleteResult;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class MatchScheduleEventKafkaListener {
    private static final String COLLECTION = "team_match_schedule_events";
    private final MongoTemplate mongoTemplate;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = "match.schedule.events", groupId = "fta-team-match-schedule")
    public void consume(String payload) {
        try {
            JsonNode event = objectMapper.readTree(payload);
            String matchId = event.path("matchId").asText();
            if (matchId.isBlank()) return;
            Document snapshot = Document.parse(payload);
            snapshot.put("_id", matchId);
            snapshot.put("id", matchId);
            mongoTemplate.save(snapshot, COLLECTION);
        } catch (Exception exception) {
            log.error("Could not persist match schedule event: {}", exception.getMessage());
        }
    }
}
