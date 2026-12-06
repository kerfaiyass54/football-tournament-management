package com.kerfaiyassine.injury.entities;

import static org.junit.jupiter.api.Assertions.*;

import com.kerfaiyassine.injury.dtos.InjuryEvent;
import java.time.Instant;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;

class InjuryOutboxMessageTest {

    @Test
    void pendingMessageKeepsEventIdentityAndPlayerPartitionKey() {
        Instant occurredAt = Instant.parse("2026-12-06T10:00:00Z");
        InjuryEvent event = new InjuryEvent(
                "event-123",
                "INJURY_RECORDED",
                42L,
                "player-7",
                LocalDate.parse("2026-12-05"),
                14,
                "Muscle",
                "PENDING_START",
                null,
                occurredAt);

        InjuryOutboxMessage message = InjuryOutboxMessage.pending(event, "{\"eventId\":\"event-123\"}");

        assertEquals("event-123", message.getEventId());
        assertEquals("player-7", message.getAggregateKey());
        assertEquals("{\"eventId\":\"event-123\"}", message.getPayload());
        assertEquals(occurredAt, message.getOccurredAt());
        assertNull(message.getPublishedAt());
        assertEquals(0, message.getAttempts());
    }

    @Test
    void failedDeliveryCanBeRetriedAndSuccessfulDeliveryClearsTheError() {
        InjuryEvent event = new InjuryEvent(
                "event-456",
                "INJURY_UPDATED",
                43L,
                "player-8",
                LocalDate.parse("2026-12-05"),
                7,
                "Ankle",
                "PENDING_START",
                null,
                Instant.now());
        InjuryOutboxMessage message = InjuryOutboxMessage.pending(event, "{}");

        message.markFailed("Kafka temporarily unavailable");
        assertEquals(1, message.getAttempts());
        assertEquals("Kafka temporarily unavailable", message.getLastError());
        assertNull(message.getPublishedAt());

        Instant publishedAt = Instant.now();
        message.markPublished(publishedAt);
        assertEquals(publishedAt, message.getPublishedAt());
        assertNull(message.getLastError());
        assertEquals(1, message.getAttempts());
    }
}
