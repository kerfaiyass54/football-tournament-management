package com.kerfaiyassine.stadium.services;

import com.kerfaiyassine.stadium.dtos.OperationRequest;
import com.kerfaiyassine.stadium.dtos.OperationVerification;
import com.kerfaiyassine.stadium.dtos.StadiumRequest;
import com.kerfaiyassine.stadium.entities.Operation;
import com.kerfaiyassine.stadium.entities.Stadium;
import com.kerfaiyassine.stadium.enums.OperationStatus;
import com.kerfaiyassine.stadium.repositories.OperationRepository;
import com.kerfaiyassine.stadium.repositories.StadiumRepository;
import java.util.ArrayList;
import java.util.List;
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
        return stadiumRepository.save(Stadium.builder()
                .name(request.name())
                .city(request.city())
                .capacity(request.capacity())
                .builderId(request.builderId())
                .teamId(request.teamId())
                .build());
    }

    public Stadium get(String id) {
        return stadiumRepository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Stadium not found"));
    }

    public Page<Stadium> search(String city, Integer minCapacity, Pageable pageable) {
        if (city != null && !city.isBlank()) return stadiumRepository.findByCityIgnoreCase(city, pageable);
        if (minCapacity != null) return stadiumRepository.findByCapacityGreaterThanEqual(minCapacity, pageable);
        return stadiumRepository.findAll(pageable);
    }

    public Stadium update(String id, StadiumRequest request) {
        Stadium stadium = get(id);
        stadium.setName(request.name());
        stadium.setCity(request.city());
        stadium.setCapacity(request.capacity());
        stadium.setBuilderId(request.builderId());
        stadium.setTeamId(request.teamId());
        return stadiumRepository.save(stadium);
    }

    public void delete(String id) {
        Stadium stadium = get(id);
        if (operationRepository.existsByStadiumId(id))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Stadium has operations and cannot be deleted");
        stadiumRepository.delete(stadium);
    }

    public Operation createOperation(String stadiumId, OperationRequest request) {
        get(stadiumId);
        if (!request.endTime().isAfter(request.startTime()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Operation endTime must be after startTime");
        return operationRepository.save(Operation.builder()
                .stadiumId(stadiumId)
                .name(request.name())
                .description(request.description())
                .type(request.type())
                .startTime(request.startTime())
                .endTime(request.endTime())
                .status(OperationStatus.PLANNED)
                .build());
    }

    public Page<Operation> getOperations(String stadiumId, OperationStatus status, Pageable pageable) {
        get(stadiumId);
        return status == null
                ? operationRepository.findByStadiumId(stadiumId, pageable)
                : operationRepository.findByStadiumIdAndStatus(stadiumId, status, pageable);
    }

    public OperationVerification verifyOperations(String stadiumId) {
        get(stadiumId);
        List<Operation> operations = operationRepository.findByStadiumIdOrderByStartTimeAsc(stadiumId);
        List<String> overlappingIds = new ArrayList<>();
        for (int i = 0; i < operations.size(); i++) {
            Operation current = operations.get(i);
            if (current.getStatus() == OperationStatus.CANCELLED || current.getStatus() == OperationStatus.COMPLETED)
                continue;
            for (int j = i + 1; j < operations.size(); j++) {
                Operation next = operations.get(j);
                if (next.getStatus() == OperationStatus.CANCELLED || next.getStatus() == OperationStatus.COMPLETED)
                    continue;
                if (next.getStartTime().isBefore(current.getEndTime())) {
                    overlappingIds.add(current.getId());
                    overlappingIds.add(next.getId());
                } else {
                    break;
                }
            }
        }
        List<String> uniqueConflicts = overlappingIds.stream().distinct().toList();
        long planned = operations.stream()
                .filter(item -> item.getStatus() == OperationStatus.PLANNED)
                .count();
        long inProgress = operations.stream()
                .filter(item -> item.getStatus() == OperationStatus.IN_PROGRESS)
                .count();
        long completed = operations.stream()
                .filter(item -> item.getStatus() == OperationStatus.COMPLETED)
                .count();
        long cancelled = operations.stream()
                .filter(item -> item.getStatus() == OperationStatus.CANCELLED)
                .count();
        boolean ready = uniqueConflicts.isEmpty() && inProgress == 0;
        return new OperationVerification(
                stadiumId,
                operations.size(),
                planned,
                inProgress,
                completed,
                cancelled,
                uniqueConflicts,
                ready,
                ready
                        ? "No scheduling conflicts or active operations detected"
                        : "Resolve overlapping operations and finish active work before declaring the stadium ready");
    }

    public Operation changeOperationStatus(String stadiumId, String operationId, OperationStatus status) {
        get(stadiumId);
        Operation operation = operationRepository
                .findById(operationId)
                .filter(item -> stadiumId.equals(item.getStadiumId()))
                .orElseThrow(
                        () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Operation not found for stadium"));
        if (operation.getStatus() == status) return operation;
        boolean allowed =
                switch (operation.getStatus()) {
                    case PLANNED -> status == OperationStatus.IN_PROGRESS || status == OperationStatus.CANCELLED;
                    case IN_PROGRESS -> status == OperationStatus.COMPLETED || status == OperationStatus.CANCELLED;
                    case COMPLETED, CANCELLED -> false;
                };
        if (!allowed) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Allowed transitions are PLANNED -> IN_PROGRESS/CANCELLED and IN_PROGRESS -> COMPLETED/CANCELLED");
        }
        if (status == OperationStatus.IN_PROGRESS) {
            boolean overlap = operationRepository.findByStadiumIdOrderByStartTimeAsc(stadiumId).stream()
                    .filter(other -> !operationId.equals(other.getId()))
                    .filter(other -> other.getStatus() != OperationStatus.CANCELLED
                            && other.getStatus() != OperationStatus.COMPLETED)
                    .anyMatch(other -> other.getStartTime().isBefore(operation.getEndTime())
                            && other.getEndTime().isAfter(operation.getStartTime()));
            if (overlap) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT, "Another active or planned operation overlaps this time slot");
            }
        }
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
