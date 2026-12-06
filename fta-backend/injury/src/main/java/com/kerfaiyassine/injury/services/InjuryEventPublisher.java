package com.kerfaiyassine.injury.services;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kerfaiyassine.injury.dtos.InjuryEvent;
import com.kerfaiyassine.injury.entities.InjuryOutboxMessage;
import com.kerfaiyassine.injury.repositories.InjuryOutboxRepository;
import java.time.Instant;
import java.util.concurrent.TimeUnit;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class InjuryEventPublisher {
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;
    private final InjuryOutboxRepository outboxRepository;
    private final String topic;

    public InjuryEventPublisher(
            KafkaTemplate<String, String> kafkaTemplate,
            ObjectMapper objectMapper,
            InjuryOutboxRepository outboxRepository,
            @Value("${app.kafka.topics.player-injuries:player.injuries.events}") String topic) {
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
        this.outboxRepository = outboxRepository;
        this.topic = topic;
    }

    /**
     * Called inside the same database transaction as the injury write.
     * The event is committed atomically with the domain change and published asynchronously.
     */
    public void enqueue(InjuryEvent event) {
        try {
            String payload = objectMapper.writeValueAsString(event);
            outboxRepository.save(InjuryOutboxMessage.pending(event, payload));
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Could not serialize injury event", exception);
        }
    }

    /**
     * At-least-once delivery: a process crash after Kafka accepts a message but
     * before publishedAt is committed can cause a replay. Consumers must deduplicate
     * by eventId, which is stable in the persisted payload.
     */
    @Scheduled(fixedDelayString = "${app.kafka.outbox.poll-ms:2000}")
    public void publishPending() {
        for (InjuryOutboxMessage message : outboxRepository.findTop50ByPublishedAtIsNullOrderByOccurredAtAsc()) {
            try {
                kafkaTemplate
                        .send(topic, message.getAggregateKey(), message.getPayload())
                        .get(10, TimeUnit.SECONDS);
                message.markPublished(Instant.now());
                outboxRepository.save(message);
            } catch (Exception exception) {
                if (exception instanceof InterruptedException) {
                    Thread.currentThread().interrupt();
                }
                message.markFailed(exception.getMessage());
                outboxRepository.save(message);
                log.warn(
                        "Could not publish injury event {} (attempt {}); it will be retried",
                        message.getEventId(),
                        message.getAttempts(),
                        exception);
            }
        }
    }
}
