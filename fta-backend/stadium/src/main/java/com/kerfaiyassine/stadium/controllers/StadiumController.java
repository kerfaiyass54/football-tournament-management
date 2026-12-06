package com.kerfaiyassine.stadium.controllers;

import com.kerfaiyassine.stadium.dtos.OperationRequest;
import com.kerfaiyassine.stadium.dtos.OperationVerification;
import com.kerfaiyassine.stadium.dtos.StadiumRequest;
import com.kerfaiyassine.stadium.entities.Operation;
import com.kerfaiyassine.stadium.entities.Stadium;
import com.kerfaiyassine.stadium.enums.OperationStatus;
import com.kerfaiyassine.stadium.services.StadiumService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/stadiums")
@RequiredArgsConstructor
@CrossOrigin
@Validated
public class StadiumController {
    private final StadiumService stadiumService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Stadium create(@Valid @RequestBody StadiumRequest request) {
        return stadiumService.create(request);
    }

    @GetMapping("/{id}")
    public Stadium get(@PathVariable String id) {
        return stadiumService.get(id);
    }

    @GetMapping
    public Page<Stadium> search(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) @Min(1) Integer minCapacity,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return stadiumService.search(
                city, minCapacity, PageRequest.of(page, size, Sort.by("name").ascending()));
    }

    @PutMapping("/{id}")
    public Stadium update(@PathVariable String id, @Valid @RequestBody StadiumRequest request) {
        return stadiumService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        stadiumService.delete(id);
    }

    @PostMapping("/{stadiumId}/operations")
    @ResponseStatus(HttpStatus.CREATED)
    public Operation createOperation(@PathVariable String stadiumId, @Valid @RequestBody OperationRequest request) {
        return stadiumService.createOperation(stadiumId, request);
    }

    @GetMapping("/{stadiumId}/operations")
    public Page<Operation> getOperations(
            @PathVariable String stadiumId,
            @RequestParam(required = false) OperationStatus status,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return stadiumService.getOperations(
                stadiumId,
                status,
                PageRequest.of(page, size, Sort.by("startTime").descending()));
    }

    @GetMapping("/{stadiumId}/operations/verification")
    public OperationVerification verifyOperations(@PathVariable String stadiumId) {
        return stadiumService.verifyOperations(stadiumId);
    }

    @PatchMapping("/{stadiumId}/operations/{operationId}/status")
    public Operation changeOperationStatus(
            @PathVariable String stadiumId, @PathVariable String operationId, @RequestParam OperationStatus status) {
        return stadiumService.changeOperationStatus(stadiumId, operationId, status);
    }

    @PutMapping("/{stadiumId}/builder/{builderId}")
    public Stadium assignBuilder(@PathVariable String stadiumId, @PathVariable String builderId) {
        return stadiumService.assignBuilder(stadiumId, builderId);
    }

    @DeleteMapping("/{stadiumId}/builder/{builderId}")
    public Stadium unassignBuilder(@PathVariable String stadiumId, @PathVariable String builderId) {
        return stadiumService.unassignBuilder(stadiumId, builderId);
    }

    @PutMapping("/{stadiumId}/team/{teamId}")
    public Stadium assignTeam(@PathVariable String stadiumId, @PathVariable String teamId) {
        return stadiumService.assignTeam(stadiumId, teamId);
    }

    @DeleteMapping("/{stadiumId}/team/{teamId}")
    public Stadium unassignTeam(@PathVariable String stadiumId, @PathVariable String teamId) {
        return stadiumService.unassignTeam(stadiumId, teamId);
    }

    // divide this file according to the responsibility
}
