package com.kerfaiyassine.match.services;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import com.kerfaiyassine.match.entities.Match;
import com.kerfaiyassine.match.entities.MatchStatus;
import com.kerfaiyassine.match.events.MatchScheduleEvent;
import java.time.LocalDate;
import java.time.LocalTime;
import org.junit.jupiter.api.Test;
import org.springframework.kafka.core.KafkaTemplate;

class MatchScheduleEventPublisherTest {
    @Test
    void publishesScheduleSnapshotUsingMatchIdAsKafkaKey() {
        @SuppressWarnings("unchecked")
        KafkaTemplate<String, Object> kafkaTemplate = mock(KafkaTemplate.class);
        MatchScheduleEventPublisher publisher = new MatchScheduleEventPublisher(kafkaTemplate, "match.schedule.events");
        Match match = Match.builder()
                .id("match-42")
                .date(LocalDate.of(2026, 12, 12))
                .time(LocalTime.of(18, 30))
                .tournamentId("tournament-1")
                .homeTeamId("team-home")
                .awayTeamId("team-away")
                .status(MatchStatus.SCHEDULED)
                .build();

        publisher.publish("MATCH_CREATED", match);

        var eventCaptor = org.mockito.ArgumentCaptor.forClass(Object.class);
        verify(kafkaTemplate).send(eq("match.schedule.events"), eq("match-42"), eventCaptor.capture());
        assertInstanceOf(MatchScheduleEvent.class, eventCaptor.getValue());
        MatchScheduleEvent event = (MatchScheduleEvent) eventCaptor.getValue();
        assertEquals("MATCH_CREATED", event.eventType());
        assertEquals("match-42", event.matchId());
        assertEquals("team-home", event.homeTeamId());
        assertEquals("team-away", event.awayTeamId());
    }
}
