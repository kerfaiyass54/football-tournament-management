package com.kerfaiyassine.train.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.train.dtos.TrainingCompletionRequest;
import com.kerfaiyassine.train.entities.Field;
import com.kerfaiyassine.train.entities.Training;
import com.kerfaiyassine.train.entities.TrainingStatus;
import com.kerfaiyassine.train.events.TrainingScheduleEventPublisher;
import com.kerfaiyassine.train.repositories.FieldRepository;
import com.kerfaiyassine.train.repositories.TrainingRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.util.StringUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class TrainingService {
    private final FieldRepository fieldRepository;
    private final TrainingRepository trainingRepository;
    private final TrainingScheduleEventPublisher scheduleEventPublisher;
    private final RestClient.Builder clients;

    @Value("${services.team.url:http://localhost:8054}")
    private String teamUrl;

    public Field createField(Field field) {
        if (field.getTeamId() != null && !field.getTeamId().isBlank()) verifyTeam(field.getTeamId());
        return fieldRepository.save(field);
    }

    public Field getField(String id) {
        return fieldRepository.findById(id)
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
        Field field = getField(training.getFieldId());
        if (training.getDate().isBefore(LocalDate.now()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Training date cannot be in the past");
        verifyTeam(training.getTeamId());
        if (field.getTeamId() == null || field.getTeamId().isBlank()) {
            field.setTeamId(training.getTeamId());
            fieldRepository.save(field);
        } else if (!field.getTeamId().equals(training.getTeamId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "The selected field is assigned to another team");
        }
        Training saved = trainingRepository.save(training);
        scheduleEventPublisher.publish("TRAINING_CREATED", saved);
        return saved;
    }

    public Training completeTraining(String trainingId, TrainingCompletionRequest request) {
        Training training = trainingRepository.findById(trainingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Training not found"));
        if (training.getStatus() == TrainingStatus.COMPLETED && training.isCompletionEventPublished())
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Training completion event was already published");
        if (training.getDate().isAfter(LocalDate.now()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A future training cannot be marked completed");
        if (request.containsInjury() && (!StringUtils.hasText(request.playerId())
                || !StringUtils.hasText(request.injuryType()) || request.injuryDuration() == null))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "playerId, injuryType and injuryDuration must be provided together");
        training.setStatus(TrainingStatus.COMPLETED);
        training.setCompletionEventPublished(false);
        Training saved = trainingRepository.save(training);
        scheduleEventPublisher.publishCompleted(saved, request);
        saved.setCompletionEventPublished(true);
        return trainingRepository.save(saved);
    }

    public List<Training> findByField(String fieldId) {
        getField(fieldId);
        return trainingRepository.findByFieldIdOrderByDateDesc(fieldId);
    }

    public List<Training> findByTeam(String teamId) {
        return trainingRepository.findByTeamIdOrderByDateDesc(teamId);
    }

    public Field assignTeam(String fieldId, String teamId) {
        verifyTeam(teamId);
        Field field = getField(fieldId);
        if (field.getTeamId() != null && !field.getTeamId().equals(teamId))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Field is already assigned to another team");
        field.setTeamId(teamId);
        return fieldRepository.save(field);
    }

    public Field unassignTeam(String fieldId, String teamId) {
        Field field = getField(fieldId);
        if (!teamId.equals(field.getTeamId())) return field;
        if (!trainingRepository.findByFieldIdOrderByDateDesc(fieldId).isEmpty())
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A field with training sessions cannot be unassigned");
        field.setTeamId(null);
        return fieldRepository.save(field);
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

    private void verifyTeam(String teamId) {
        try {
            JsonNode team = clients.build().get().uri(teamUrl + "/team/{id}", teamId).retrieve().body(JsonNode.class);
            if (team == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Team not found");
        } catch (ResponseStatusException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Team service could not verify the team", exception);
        }
    }
}