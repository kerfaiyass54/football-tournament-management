package com.kerfaiyassine.tournament.services;

import com.kerfaiyassine.tournament.agents.FixtureGenerationAgent;
import com.kerfaiyassine.tournament.events.TournamentFixtureBatchEvent;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
public class TournamentFixtureEventPublisher {
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final String topic;

    public TournamentFixtureEventPublisher(
            @Qualifier("tournamentDrawKafkaTemplate") KafkaTemplate<String, Object> kafkaTemplate,
            @Value("${app.kafka.topics.match-fixtures:tournament.fixtures.generated}") String topic) {
        this.kafkaTemplate = kafkaTemplate;
        this.topic = topic;
    }

    public String publish(String tournamentId, List<FixtureGenerationAgent.Fixture> fixtures) {
        List<TournamentFixtureBatchEvent.Fixture> payload = fixtures.stream()
                .map(fixture -> new TournamentFixtureBatchEvent.Fixture(
                        fixture.homeTeamId(), fixture.awayTeamId(), fixture.round(), fixture.matchNumber(),
                        fixture.date(), fixture.time(), fixture.refereeId(), fixture.stadiumId()))
                .toList();
        String eventId = UUID.randomUUID().toString();
        TournamentFixtureBatchEvent event =
                new TournamentFixtureBatchEvent(eventId, tournamentId, payload, Instant.now());
        try {
            kafkaTemplate.send(topic, tournamentId, event).get(10, TimeUnit.SECONDS);
            return eventId;
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Publishing tournament fixtures was interrupted", exception);
        } catch (Exception exception) {
            throw new IllegalStateException("Could not publish tournament fixtures", exception);
        }
    }
}