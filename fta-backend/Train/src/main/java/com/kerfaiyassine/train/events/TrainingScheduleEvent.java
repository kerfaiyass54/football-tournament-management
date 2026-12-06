package com.kerfaiyassine.train.events;

import com.kerfaiyassine.train.entities.Training;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record TrainingScheduleEvent(
        String eventId,
        String eventType,
        String trainingId,
        LocalDate date,
        Integer duration,
        String exerciseType,
        String teamId,
        String fieldId,
        Instant occurredAt) {
    public static TrainingScheduleEvent from(String eventType, Training training) {
        return new TrainingScheduleEvent(
                UUID.randomUUID().toString(),
                eventType,
                training.getId(),
                training.getDate(),
                training.getDuration(),
                training.getExerciseType(),
                training.getTeamId(),
                training.getFieldId(),
                Instant.now());
    }
}
