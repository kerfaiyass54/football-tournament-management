package com.kerfaiyassine.injury.services;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kerfaiyassine.injury.dtos.InjuryEvent;
import com.kerfaiyassine.injury.entities.InjuryOutboxMessage;
import com.kerfaiyassine.injury.repositories.InjuryOutboxRepository;
import java.time.Instant;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.kafka.core.KafkaTemplate;

class InjuryEventPublisherTest {

    @Test
    void enqueuePersistsTheEventInsteadOfPublishingBeforeCommit() {
        @SuppressWarnings("unchecked")
        KafkaTemplate<String, String> kafkaTemplate = mock(KafkaTemplate.class);
        ObjectMapper objectMapper = new ObjectMapper().findAndRegisterModules();
        InjuryOutboxRepository outboxRepository = mock(InjuryOutboxRepository.class);
        InjuryEventPublisher publisher =
                new InjuryEventPublisher(kafkaTemplate, objectMapper, outboxRepository, "player.injuries.events");
        InjuryEvent event = new InjuryEvent(
                "event-789",
                "INJURY_REMOVED",
                99L,
                "player-9",
                LocalDate.parse("2026-12-01"),
                10,
                "Knee",
                "PENDING_START",
                null,
                Instant.parse("2026-12-06T10:00:00Z"));

        publisher.enqueue(event);

        ArgumentCaptor<InjuryOutboxMessage> captor = ArgumentCaptor.forClass(InjuryOutboxMessage.class);
        verify(outboxRepository).save(captor.capture());
        assertEquals("event-789", captor.getValue().getEventId());
        assertEquals("player-9", captor.getValue().getAggregateKey());
        verifyNoInteractions(kafkaTemplate);
    }
}
