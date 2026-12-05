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
public class TrainingScheduleEventKafkaListener {
    private static final String COLLECTION = "team_training_schedule_events";
    private final MongoTemplate mongoTemplate;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = "training.schedule.events", groupId = "fta-team-training-schedule")
    public void consume(String payload) {
        try {
            JsonNode event = objectMapper.readTree(payload);
            String trainingId = event.path("trainingId").asText();
            if (trainingId.isBlank()) return;
            Document snapshot = Document.parse(payload);
            snapshot.put("_id", trainingId);
            snapshot.put("id", trainingId);
            mongoTemplate.save(snapshot, COLLECTION);
        } catch (Exception exception) {
            log.error("Could not persist training schedule event: {}", exception.getMessage());
        }
    }
}
