package com.kerfaiyassine.train.services;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.kerfaiyassine.train.entities.Field;
import com.kerfaiyassine.train.entities.Training;
import com.kerfaiyassine.train.events.TrainingScheduleEventPublisher;
import com.kerfaiyassine.train.repositories.FieldRepository;
import com.kerfaiyassine.train.repositories.TrainingRepository;
import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

@ExtendWith(MockitoExtension.class)
class TrainingServiceTest {
    @Mock
    private FieldRepository fieldRepository;

    @Mock
    private TrainingRepository trainingRepository;

    @Mock
    private TrainingScheduleEventPublisher scheduleEventPublisher;

    @InjectMocks
    private TrainingService trainingService;

    @Test
    void publishesScheduleEventAfterTrainingIsPersisted() {
        Field field = Field.builder().id("field-1").city("Munich").build();
        Training training = Training.builder()
                .date(LocalDate.now().plusDays(2))
                .duration(90)
                .exerciseType("Tactical")
                .teamId("team-1")
                .fieldId("field-1")
                .build();
        Training saved = Training.builder()
                .id("training-1")
                .date(training.getDate())
                .duration(90)
                .exerciseType("Tactical")
                .teamId("team-1")
                .fieldId("field-1")
                .build();
        when(fieldRepository.findById("field-1")).thenReturn(Optional.of(field));
        when(trainingRepository.save(training)).thenReturn(saved);

        Training result = trainingService.createTraining(training);

        assertEquals("training-1", result.getId());
        verify(trainingRepository).save(training);
        verify(scheduleEventPublisher).publish("TRAINING_CREATED", saved);
    }

    @Test
    void rejectsPastTrainingWithoutPublishingEvent() {
        Field field = Field.builder().id("field-1").city("Munich").build();
        Training training = Training.builder()
                .date(LocalDate.now().minusDays(1))
                .duration(90)
                .exerciseType("Tactical")
                .teamId("team-1")
                .fieldId("field-1")
                .build();
        when(fieldRepository.findById("field-1")).thenReturn(Optional.of(field));

        assertThrows(ResponseStatusException.class, () -> trainingService.createTraining(training));

        verifyNoInteractions(trainingRepository, scheduleEventPublisher);
    }
}
