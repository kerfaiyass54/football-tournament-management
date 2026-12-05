package com.kerfaiyassine.match.events;

import com.kerfaiyassine.match.entities.MatchEvent;
import com.kerfaiyassine.match.repositories.MatchEventRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Component
@RequiredArgsConstructor
@Slf4j
public class MatchEventOutboxPublisher {
    private final MatchEventRepository events;
    private final KafkaTemplate<String, Object> kafka;

    @Value("${app.kafka.topics.match-events:match.events.raw}")
    private String topic;

    @Scheduled(fixedDelayString = "${app.kafka.outbox.poll-ms:1000}")
    public void publishPending() {
        List<MatchEvent> pending = events.findTop100ByEventPublishedFalseOrderByOccurredAtAsc();
        for (MatchEvent event : pending) {
            try {
                MatchEventMessage message = new MatchEventMessage(
                        event.getEventId(),
                        event.getSequence(),
                        event.getMatchId(),
                        event.getTournamentId(),
                        event.getHomeTeamId(),
                        event.getAwayTeamId(),
                        event.getTeamId(),
                        event.getPlayerId(),
                        event.getRelatedPlayerId(),
                        event.getType(),
                        event.getPeriod(),
                        event.getMinute(),
                        event.getAddedTime(),
                        event.getDescription(),
                        event.getRefereeId(),
                        event.getDecision(),
                        event.getOccurredAt(),
                        event.getMetadata()
                );
                kafka.send(topic, event.getMatchId(), message).get(10, TimeUnit.SECONDS);
                event.setEventPublished(true);
                event.setEventPublishedAt(Instant.now());
                events.save(event);
            } catch (Exception exception) {
                // Leave the event pending; the next scheduled pass retries it.
                log.warn("Match event {} remains pending for Kafka publication", event.getEventId(), exception);
                break;
            }
        }
    }
}
