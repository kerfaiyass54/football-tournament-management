package com.kerfaiyassine.usermanagement.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

/**
 * Declares identity topics as application infrastructure.
 * Spring Kafka's KafkaAdmin creates missing topics during application startup.
 */
@Configuration
public class KafkaTopicConfiguration {

    @Bean
    public NewTopic userProfileEventsTopic(
            @Value("${app.kafka.user-profile-topic:identity.user-profile-events}") String topic,
            @Value("${app.kafka.topic-partitions:3}") int partitions,
            @Value("${app.kafka.topic-replication-factor:1}") short replicationFactor) {
        return TopicBuilder.name(topic)
                .partitions(partitions)
                .replicas(replicationFactor)
                .build();
    }

    @Bean
    public NewTopic userEventsTopic(
            @Value("${app.kafka.user-events-topic:identity.user-events}") String topic,
            @Value("${app.kafka.topic-partitions:3}") int partitions,
            @Value("${app.kafka.topic-replication-factor:1}") short replicationFactor) {
        return TopicBuilder.name(topic)
                .partitions(partitions)
                .replicas(replicationFactor)
                .build();
    }
}
