package com.kerfaiyassine.train.events;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kerfaiyassine.train.entities.Training;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
public class TrainingScheduleEventPublisher {
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;
    private final String topic;

    public TrainingScheduleEventPublisher(
            KafkaTemplate<String, String> kafkaTemplate,
            ObjectMapper objectMapper,
            @Value("${app.kafka.topics.training-schedule:training.schedule.events}") String topic) {
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
        this.topic = topic;
    }

    public void publish(String eventType, Training training) {
        try {
            kafkaTemplate.send(
                    topic,
                    training.getId(),
                    objectMapper.writeValueAsString(TrainingScheduleEvent.from(eventType, training)));
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Could not serialize training schedule event", exception);
        }
    }
}
