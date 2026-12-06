package com.kerfaiyassine.match.events;

import com.kerfaiyassine.match.entities.Participation;
import com.kerfaiyassine.match.repositories.ParticipationRepository;
import java.time.Instant;
import java.util.List;
import java.util.concurrent.TimeUnit;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class MatchParticipationOutboxPublisher {
    private final ParticipationRepository participations;
    private final MongoTemplate mongoTemplate;
    private final KafkaTemplate<String, Object> kafka;

    @Value("${app.kafka.topics.match-participations:match.participations.recorded}")
    private String topic;

    @Scheduled(fixedDelayString = "${app.kafka.outbox.poll-ms:2000}")
    public void publishPending() {
        List<Participation> pending = participations.findTop100ByEventPublishedFalseOrderByUpdatedAtAsc();
        for (Participation participation : pending) {
            try {
                int version = participation.getEventVersion() == null ? 1 : participation.getEventVersion();
                String eventId = participation.getId() + ":" + version;
                MatchParticipationRecordedEvent event = new MatchParticipationRecordedEvent(
                        eventId,
                        1,
                        participation.getMatchId(),
                        participation.getPlayerId(),
                        participation.getTeamId(),
                        participation.getRefereeId(),
                        participation.getMinutesPlayed(),
                        participation.getRating(),
                        participation.getGoals(),
                        participation.getAssists(),
                        participation.getCards() == null ? List.of() : List.copyOf(participation.getCards()),
                        participation.getUpdatedAt() == null ? Instant.now() : participation.getUpdatedAt());
                kafka.send(topic, participation.getMatchId(), event).get(10, TimeUnit.SECONDS);
                mongoTemplate.updateFirst(
                        Query.query(Criteria.where("_id")
                                .is(participation.getId())
                                .and("eventVersion")
                                .is(version)
                                .and("eventPublished")
                                .is(false)),
                        new Update().set("eventPublished", true).set("eventPublishedAt", Instant.now()),
                        Participation.class);
            } catch (Exception exception) {
                log.warn("Participation event remains pending for record {}", participation.getId(), exception);
                break;
            }
        }
    }
}
