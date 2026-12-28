package com.kerfaiyassine.usermanagement.service;

import java.time.Duration;
import java.util.List;
import java.util.concurrent.TimeUnit;
import org.apache.kafka.clients.admin.AdminClient;
import org.springframework.kafka.core.KafkaAdmin;
import org.springframework.stereotype.Component;

/** Confirms that the Kafka cluster is reachable and the identity topic exists. */
@Component
public class KafkaInfrastructureVerifier {
    private final KafkaAdmin kafkaAdmin;

    public KafkaInfrastructureVerifier(KafkaAdmin kafkaAdmin) {
        this.kafkaAdmin = kafkaAdmin;
    }

    public void verifyTopic(String topic) {
        try (AdminClient admin = AdminClient.create(kafkaAdmin.getConfigurationProperties())) {
            admin.describeCluster().nodes().get(5, TimeUnit.SECONDS);
            var descriptions = admin.describeTopics(List.of(topic))
                    .allTopicNames().get(5, TimeUnit.SECONDS);
            if (!descriptions.containsKey(topic)) {
                throw new IllegalStateException("Kafka topic does not exist: " + topic);
            }
        } catch (Exception failure) {
            throw new IllegalStateException(
                    "Kafka broker/topic verification failed for " + topic, failure);
        }
    }
}
