package com.kerfaiyassine.stadium.services;

import com.kerfaiyassine.stadium.dtos.OperationRequest;
import com.kerfaiyassine.stadium.dtos.StadiumRequest;
import com.kerfaiyassine.stadium.entities.Operation;
import com.kerfaiyassine.stadium.entities.Stadium;
import com.kerfaiyassine.stadium.enums.OperationStatus;
import com.kerfaiyassine.stadium.repositories.OperationRepository;
import com.kerfaiyassine.stadium.repositories.StadiumRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class StadiumService {
    private final StadiumRepository stadiumRepository;
    private final OperationRepository operationRepository;
    public Stadium create(StadiumRequest request) {
        return stadiumRepository.save(Stadium.builder().name(request.name()).city(request.city()).capacity(request.capacity())
                .builderId(request.builderId()).teamId(request.teamId()).build());
    }
    public Stadium get(String id) {
        return stadiumRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Stadium not found"));
    }
    public Page<Stadium> search(String city, Integer minCapacity, Pageable pageable) {
        if (city != null && !city.isBlank()) return stadiumRepository.findByCityIgnoreCase(city, pageable);
        if (minCapacity != null) return stadiumRepository.findByCapacityGreaterThanEqual(minCapacity, pageable);
        return stadiumRepository.findAll(pageable);
    }
    public Stadium update(String id, StadiumRequest request) {
        Stadium stadium = get(id);
        stadium.setName(request.name()); stadium.setCity(request.city()); stadium.setCapacity(request.capacity());
        stadium.setBuilderId(request.builderId()); stadium.setTeamId(request.teamId());
        return stadiumRepository.save(stadium);
    }
    public void delete(String id) {
        Stadium stadium = get(id);
        if (operationRepository.existsByStadiumId(id)) throw new ResponseStatusException(HttpStatus.CONFLICT, "Stadium has operations and cannot be deleted");
        stadiumRepository.delete(stadium);
    }
    public Operation createOperation(String stadiumId, OperationRequest request) {
        get(stadiumId);
        if (!request.endTime().isAfter(request.startTime())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Operation endTime must be after startTime");
        return operationRepository.save(Operation.builder().stadiumId(stadiumId).name(request.name()).description(request.description())
                .type(request.type()).startTime(request.startTime()).endTime(request.endTime()).status(OperationStatus.PLANNED).build());
    }
    public Page<Operation> getOperations(String stadiumId, OperationStatus status, Pageable pageable) {
        get(stadiumId);
        return status == null ? operationRepository.findByStadiumId(stadiumId, pageable) : operationRepository.findByStadiumIdAndStatus(stadiumId, status, pageable);
    }
    public Operation changeOperationStatus(String stadiumId, String operationId, OperationStatus status) {
        get(stadiumId);
        Operation operation = operationRepository.findById(operationId).filter(item -> stadiumId.equals(item.getStadiumId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Operation not found for stadium"));
        if (operation.getStatus() == OperationStatus.COMPLETED || operation.getStatus() == OperationStatus.CANCELLED)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Final operations cannot be changed");
        operation.setStatus(status);
        return operationRepository.save(operation);
    }
    public Stadium assignBuilder(String stadiumId, String builderId) {
        Stadium stadium = get(stadiumId);
        if (stadium.getBuilderId() != null && !stadium.getBuilderId().equals(builderId))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Stadium is already assigned to another builder");
        stadium.setBuilderId(builderId);
        return stadiumRepository.save(stadium);
    }
    public Stadium unassignBuilder(String stadiumId, String builderId) {
        Stadium stadium = get(stadiumId);
        if (builderId.equals(stadium.getBuilderId())) stadium.setBuilderId(null);
        return stadiumRepository.save(stadium);
    }
    public Stadium assignTeam(String stadiumId, String teamId) {
        Stadium stadium = get(stadiumId);
        if (stadium.getTeamId() != null && !stadium.getTeamId().equals(teamId))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Stadium is already assigned to another team");
        stadium.setTeamId(teamId);
        return stadiumRepository.save(stadium);
    }
    public Stadium unassignTeam(String stadiumId, String teamId) {
        Stadium stadium = get(stadiumId);
        if (teamId.equals(stadium.getTeamId())) stadium.setTeamId(null);
        return stadiumRepository.save(stadium);
    }
}
