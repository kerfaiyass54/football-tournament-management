package com.kerfaiyassine.usermanagement.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Periodically checks that the identity event topic is present on a reachable broker. */
@Component
public class KafkaInfrastructureHealthJob {
    private static final Logger log = LoggerFactory.getLogger(KafkaInfrastructureHealthJob.class);
    private final KafkaInfrastructureVerifier verifier;
    private final String topic;

    public KafkaInfrastructureHealthJob(
            KafkaInfrastructureVerifier verifier,
            @Value("${app.kafka.user-profile-topic:identity.user-profile-events}") String topic) {
        this.verifier = verifier;
        this.topic = topic;
    }

    @Scheduled(fixedDelayString = "${app.kafka.health-check-delay-ms:60000}")
    public void verify() {
        try {
            verifier.verifyTopic(topic);
            log.debug("Kafka broker and topic {} are available", topic);
        } catch (RuntimeException failure) {
            log.error("Kafka identity topic health check failed for {}", topic, failure);
        }
    }
}
