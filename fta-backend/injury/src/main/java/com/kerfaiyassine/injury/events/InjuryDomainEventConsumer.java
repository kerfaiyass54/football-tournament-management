package com.kerfaiyassine.injury.events;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kerfaiyassine.injury.services.InjuryService;
import java.time.Instant;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class InjuryDomainEventConsumer {
    private final ObjectMapper objectMapper;
    private final InjuryService injuryService;

    @KafkaListener(topics = "${app.kafka.topics.match-events:match.events.raw}",
            groupId = "${app.kafka.match-injury-group:injury-service-match-events}")
    public void onMatchEvent(String payload) {
        try {
            JsonNode event = objectMapper.readTree(payload);
            if (!("INJURY".equalsIgnoreCase(event.path("type").asText()) || "INJURY_STOPPAGE".equalsIgnoreCase(event.path("type").asText()))
                    || !"CONFIRMED".equalsIgnoreCase(event.path("decision").asText())) return;
            JsonNode metadata = event.path("metadata");
            record(event.path("eventId").asText(), event.path("playerId").asText(),
                    event.path("teamId").asText(null), metadata.path("injuryType").asText(null),
                    metadata.hasNonNull("durationDays") ? metadata.path("durationDays").asInt()
                            : metadata.path("duration").asInt(0),
                    event.path("occurredAt").asText(null));
        } catch (JsonProcessingException exception) {
            log.warn("Ignoring malformed match injury event payload", exception);
        }
    }

    @KafkaListener(topics = "${app.kafka.topics.training-schedule:training.schedule.events}",
            groupId = "${app.kafka.training-injury-group:injury-service-training-events}")
    public void onTrainingEvent(String payload) {
        try {
            JsonNode event = objectMapper.readTree(payload);
            if (!"TRAINING_COMPLETED".equalsIgnoreCase(event.path("eventType").asText())) return;
            record(event.path("eventId").asText(), event.path("playerId").asText(),
                    event.path("teamId").asText(null), event.path("injuryType").asText(null), event.path("injuryDuration").asInt(0),
                    event.path("occurredAt").asText(null));
        } catch (JsonProcessingException exception) {
            log.warn("Ignoring malformed training injury event payload", exception);
        }
    }

    private void record(String eventId, String playerId, String teamId, String injuryType, int duration, String occurredAt) {
        if (eventId == null || eventId.isBlank() || playerId == null || playerId.isBlank()
                || injuryType == null || injuryType.isBlank() || duration <= 0) return;
        LocalDate date = LocalDate.now();
        if (occurredAt != null && !occurredAt.isBlank()) {
            try { date = Instant.parse(occurredAt).atZone(java.time.ZoneOffset.UTC).toLocalDate(); }
            catch (Exception ignored) { /* Use today's date when the source timestamp is malformed. */ }
        }
        injuryService.recordFromEvent(eventId, playerId, teamId, injuryType, duration, date);
    }
}