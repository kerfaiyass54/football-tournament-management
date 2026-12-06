package com.kerfaiyassine.Train.controllers;

import com.kerfaiyassine.train.entities.Field;
import com.kerfaiyassine.train.entities.Training;
import com.kerfaiyassine.train.services.TrainingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@CrossOrigin
public class TrainingController {
    // use response entity and exception handling to return proper status codes and messages
    // use meaningful name
    // the api should be used by the relevant actor
    private final TrainingService trainingService;

    @PostMapping("/fields")
    @ResponseStatus(HttpStatus.CREATED)
    public Field createField(@Valid @RequestBody Field field) {
        return trainingService.createField(field);
    }

    @GetMapping("/fields")
    public List<Field> getFields(@RequestParam(required = false) String city) {
        return trainingService.findFields(city);
    }

    @GetMapping("/fields/{id}")
    public Field getField(@PathVariable String id) {
        return trainingService.getField(id);
    }

    @DeleteMapping("/fields/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteField(@PathVariable String id) {
        trainingService.deleteField(id);
    }

    @PostMapping("/trainings")
    @ResponseStatus(HttpStatus.CREATED)
    public Training createTraining(@Valid @RequestBody Training training) {
        return trainingService.createTraining(training);
    }

    @GetMapping("/trainings/fields/{fieldId}")
    public List<Training> getByField(@PathVariable String fieldId) {
        return trainingService.findByField(fieldId);
    }

    @GetMapping("/trainings/teams/{teamId}")
    public List<Training> getByTeam(@PathVariable String teamId) {
        return trainingService.findByTeam(teamId);
    }

    @PutMapping("/fields/{fieldId}/builder/{builderId}")
    public Field assignBuilder(@PathVariable String fieldId, @PathVariable String builderId) {
        return trainingService.assignBuilder(fieldId, builderId);
    }

    @DeleteMapping("/fields/{fieldId}/builder/{builderId}")
    public Field unassignBuilder(@PathVariable String fieldId, @PathVariable String builderId) {
        return trainingService.unassignBuilder(fieldId, builderId);
    }
}
