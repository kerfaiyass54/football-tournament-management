package com.kerfaiyassine.injury.entities;

import com.kerfaiyassine.injury.dtos.InjuryEvent;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Entity
@Table(
        name = "injury_event_outbox",
        indexes = {@Index(name = "idx_injury_outbox_pending", columnList = "published_at, occurred_at")})
@NoArgsConstructor
public class InjuryOutboxMessage {
    @Id
    @Column(length = 36, nullable = false)
    private String id;

    @Column(name = "event_id", length = 36, nullable = false, unique = true)
    private String eventId;

    @Column(name = "aggregate_key", length = 64, nullable = false)
    private String aggregateKey;

    @Column(name = "payload", nullable = false, columnDefinition = "TEXT")
    private String payload;

    @Column(name = "occurred_at", nullable = false)
    private Instant occurredAt;

    @Column(name = "published_at")
    private Instant publishedAt;

    @Column(name = "attempts", nullable = false)
    private int attempts;

    @Column(name = "last_error", length = 1000)
    private String lastError;

    public static InjuryOutboxMessage pending(InjuryEvent event, String payload) {
        InjuryOutboxMessage message = new InjuryOutboxMessage();
        message.id = UUID.randomUUID().toString();
        message.eventId = event.eventId();
        message.aggregateKey = event.playerId();
        message.payload = payload;
        message.occurredAt = event.occurredAt();
        message.attempts = 0;
        return message;
    }

    public void markPublished(Instant publishedAt) {
        this.publishedAt = publishedAt;
        this.lastError = null;
    }

    public void markFailed(String error) {
        this.attempts++;
        this.lastError =
                error == null ? "Unknown Kafka publishing error" : error.substring(0, Math.min(error.length(), 1000));
    }
}
