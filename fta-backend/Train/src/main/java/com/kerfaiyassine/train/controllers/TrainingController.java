package com.kerfaiyassine.train.controllers;

import com.kerfaiyassine.train.dtos.TrainingCompletionRequest;
import com.kerfaiyassine.train.entities.Field;
import com.kerfaiyassine.train.entities.Training;
import com.kerfaiyassine.train.services.TrainingService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@CrossOrigin
public class TrainingController {
    private final TrainingService trainingService;

    @PostMapping("/fields")
    public ResponseEntity<Field> createField(@Valid @RequestBody Field field) {
        return ResponseEntity.status(HttpStatus.CREATED).body(trainingService.createField(field));
    }

    @GetMapping("/fields")
    public ResponseEntity<List<Field>> getFields(@RequestParam(required = false) String city) {
        return ResponseEntity.ok(trainingService.findFields(city));
    }

    @GetMapping("/fields/{fieldId}")
    public ResponseEntity<Field> getField(@PathVariable String fieldId) {
        return ResponseEntity.ok(trainingService.getField(fieldId));
    }

    @DeleteMapping("/fields/{fieldId}")
    public ResponseEntity<Void> deleteField(@PathVariable String fieldId) {
        trainingService.deleteField(fieldId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/trainings")
    public ResponseEntity<Training> createTraining(@Valid @RequestBody Training training) {
        return ResponseEntity.status(HttpStatus.CREATED).body(trainingService.createTraining(training));
    }

    @PatchMapping("/trainings/{trainingId}/complete")
    public ResponseEntity<Training> completeTraining(
            @PathVariable String trainingId, @Valid @RequestBody TrainingCompletionRequest request) {
        return ResponseEntity.ok(trainingService.completeTraining(trainingId, request));
    }

    @GetMapping("/trainings/fields/{fieldId}")
    public ResponseEntity<List<Training>> getTrainingsForField(@PathVariable String fieldId) {
        return ResponseEntity.ok(trainingService.findByField(fieldId));
    }

    @GetMapping("/trainings/teams/{teamId}")
    public ResponseEntity<List<Training>> getTrainingsForTeam(@PathVariable String teamId) {
        return ResponseEntity.ok(trainingService.findByTeam(teamId));
    }

    @PutMapping("/fields/{fieldId}/team/{teamId}")
    public ResponseEntity<Field> assignFieldToTeam(@PathVariable String fieldId, @PathVariable String teamId) {
        return ResponseEntity.ok(trainingService.assignTeam(fieldId, teamId));
    }

    @DeleteMapping("/fields/{fieldId}/team/{teamId}")
    public ResponseEntity<Field> removeTeamFromField(@PathVariable String fieldId, @PathVariable String teamId) {
        return ResponseEntity.ok(trainingService.unassignTeam(fieldId, teamId));
    }

    @PutMapping("/fields/{fieldId}/builder/{builderId}")
    public ResponseEntity<Field> assignFieldToBuilder(@PathVariable String fieldId, @PathVariable String builderId) {
        return ResponseEntity.ok(trainingService.assignBuilder(fieldId, builderId));
    }

    @DeleteMapping("/fields/{fieldId}/builder/{builderId}")
    public ResponseEntity<Field> removeBuilderFromField(@PathVariable String fieldId, @PathVariable String builderId) {
        return ResponseEntity.ok(trainingService.unassignBuilder(fieldId, builderId));
    }
}