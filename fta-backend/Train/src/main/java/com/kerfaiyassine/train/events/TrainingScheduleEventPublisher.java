package com.kerfaiyassine.train.events;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kerfaiyassine.train.dtos.TrainingCompletionRequest;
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
        send(TrainingScheduleEvent.from(eventType, training), training.getId());
    }

    public void publishCompleted(Training training, TrainingCompletionRequest request) {
        send(TrainingScheduleEvent.completed(training, request), training.getId());
    }

    private void send(TrainingScheduleEvent event, String key) {
        try {
            kafkaTemplate.send(topic, key, objectMapper.writeValueAsString(event)).get(10, java.util.concurrent.TimeUnit.SECONDS);
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Publishing training schedule event was interrupted", exception);
        } catch (Exception exception) {
            throw new IllegalStateException("Could not publish training schedule event", exception);
        }
    }
}