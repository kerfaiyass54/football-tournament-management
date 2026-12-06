package com.kerfaiyassine.train.services;

import com.kerfaiyassine.train.entities.Field;
import com.kerfaiyassine.train.entities.Training;
import com.kerfaiyassine.train.events.TrainingScheduleEventPublisher;
import com.kerfaiyassine.train.repositories.FieldRepository;
import com.kerfaiyassine.train.repositories.TrainingRepository;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class TrainingService {
    private final FieldRepository fieldRepository;
    private final TrainingRepository trainingRepository;
    private final TrainingScheduleEventPublisher scheduleEventPublisher;

    public Field createField(Field field) {
        return fieldRepository.save(field);
    }

    public Field getField(String id) {
        return fieldRepository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Field not found"));
    }

    public List<Field> findFields(String city) {
        return city == null || city.isBlank() ? fieldRepository.findAll() : fieldRepository.findByCityIgnoreCase(city);
    }

    public void deleteField(String id) {
        getField(id);
        if (!trainingRepository.findByFieldIdOrderByDateDesc(id).isEmpty())
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Field has scheduled training sessions");
        fieldRepository.deleteById(id);
    }

    public Training createTraining(Training training) {
        getField(training.getFieldId());
        if (training.getDate().isBefore(LocalDate.now()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Training date cannot be in the past");
        Training saved = trainingRepository.save(training);
        scheduleEventPublisher.publish("TRAINING_CREATED", saved);
        return saved;
    }

    public List<Training> findByField(String fieldId) {
        getField(fieldId);
        return trainingRepository.findByFieldIdOrderByDateDesc(fieldId);
    }

    public List<Training> findByTeam(String teamId) {
        return trainingRepository.findByTeamIdOrderByDateDesc(teamId);
    }

    public Field assignBuilder(String fieldId, String builderId) {
        Field field = getField(fieldId);
        if (field.getBuilderId() != null && !field.getBuilderId().equals(builderId))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Field is already assigned to another builder");
        field.setBuilderId(builderId);
        return fieldRepository.save(field);
    }

    public Field unassignBuilder(String fieldId, String builderId) {
        Field field = getField(fieldId);
        if (builderId.equals(field.getBuilderId())) field.setBuilderId(null);
        return fieldRepository.save(field);
    }
}
