package com.kerfaiyassine.match.services;

import com.kerfaiyassine.match.entities.Match;
import com.kerfaiyassine.match.events.MatchScheduleEvent;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
public class MatchScheduleEventPublisher {
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final String topic;

    public MatchScheduleEventPublisher(
            KafkaTemplate<String, Object> kafkaTemplate,
            @Value("${app.kafka.topics.match-schedule:match.schedule.events}") String topic) {
        this.kafkaTemplate = kafkaTemplate;
        this.topic = topic;
    }

    public void publish(String eventType, Match match) {
        kafkaTemplate.send(topic, match.getId(), MatchScheduleEvent.from(eventType, match));
    }
}
