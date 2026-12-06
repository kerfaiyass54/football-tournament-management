package com.kerfaiyassine.usermanagement.service;

import com.kerfaiyassine.usermanagement.repository.UserEventOutboxRepository;
import java.time.Instant;
import java.util.concurrent.TimeUnit;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class UserEventOutboxPublisher {
    private final UserEventOutboxRepository repository;
    private final KafkaTemplate<String, String> kafka;
    private final String topic;

    public UserEventOutboxPublisher(
            UserEventOutboxRepository repository,
            KafkaTemplate<String, String> kafka,
            @Value("${app.kafka.user-events-topic}") String topic) {
        this.repository = repository;
        this.kafka = kafka;
        this.topic = topic;
    }

    @Scheduled(fixedDelayString = "${app.kafka.outbox-poll-ms:1000}")
    @Transactional
    public void publishPending() {
        for (var event : repository.findTop100ByPublishedAtIsNullOrderByCreatedAtAsc()) {
            try {
                kafka.send(topic, event.getAggregateId(), event.getPayload()).get(10, TimeUnit.SECONDS);
                event.setPublishedAt(Instant.now());
                repository.save(event);
            } catch (Exception failure) {
                event.setAttempts(event.getAttempts() + 1);
                repository.save(event);
                break;
            }
        }
    }
}