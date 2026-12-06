package com.kerfaiyassine.manager.services;

import com.kerfaiyassine.manager.dtos.CareerDTO;
import com.kerfaiyassine.manager.entities.Career;
import com.kerfaiyassine.manager.entities.Manager;
import com.kerfaiyassine.manager.enums.CareerStatus;
import com.kerfaiyassine.manager.repositories.CareerRepository;
import com.kerfaiyassine.manager.repositories.ManagerRepository;
import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.client.RestClient;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class CareerService {
    private final CareerRepository careerRepository;
    private final ManagerRepository managerRepository;
    private final RestClient.Builder clients;

    @Value("${services.team.base-url:http://localhost:8054}")
    private String teamBaseUrl;

    private void verifyTeam(String teamId) {
        try {
            clients.build().get().uri(teamBaseUrl + "/team/{id}", teamId)
                    .retrieve().toBodilessEntity();
        } catch (Exception exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Team service could not verify the selected team", exception);
        }
    }

    private void callTeamService(String method, String path, String teamId, String careerId, String managerId) {
        try {
            RestClient client = clients.build();
            if ("PUT".equals(method)) {
                client.put().uri(teamBaseUrl + path, teamId, careerId, managerId).retrieve().toBodilessEntity();
            } else {
                client.delete().uri(teamBaseUrl + path, teamId, managerId).retrieve().toBodilessEntity();
            }
        } catch (Exception exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Team service could not synchronize the manager career", exception);
        }
    }

    public Career createOffer(CareerDTO request) {
        Manager manager = managerRepository.findById(request.getManagerId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Manager not found"));
        verifyTeam(request.getTeamId());
        Career career = Career.builder()
                .managerId(request.getManagerId())
                .teamId(request.getTeamId())
                .duration(request.getDuration())
                .yearStart(request.getYearStart())
                .renewable(Boolean.TRUE.equals(request.getRenewable()))
                .status(CareerStatus.ASKED)
                .salary(request.getSalary())
                .build();
        Career saved = careerRepository.save(career);
        if (manager.getCareerIds() == null) manager.setCareerIds(new ArrayList<>());
        if (!manager.getCareerIds().contains(saved.getId())) manager.getCareerIds().add(saved.getId());
        managerRepository.save(manager);
        return saved;
    }

    public List<Career> findByManager(String managerId) {
        if (!managerRepository.existsById(managerId))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Manager not found");
        return careerRepository.findByManagerIdOrderByYearStartDesc(managerId);
    }

    public List<Career> historyByManager(String managerId) {
        return findByManager(managerId).stream()
                .filter(career -> career.getStatus() == CareerStatus.ACCEPTED
                        || career.getStatus() == CareerStatus.FINISHED)
                .toList();
    }

    public List<Career> findByTeam(String teamId) {
        return careerRepository.findByTeamIdOrderByYearStartDesc(teamId);
    }

    public Career changeStatus(String careerId, String managerId, CareerStatus status) {
        if (status == null || (status != CareerStatus.PENDING && status != CareerStatus.ACCEPTED
                && status != CareerStatus.REFUSED && status != CareerStatus.CANCELLED
                && status != CareerStatus.FINISHED)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported career status transition");
        }
        Career career = careerRepository.findByIdAndManagerId(careerId, managerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Career offer not found for manager"));
        if (career.getStatus() == CareerStatus.REFUSED || career.getStatus() == CareerStatus.CANCELLED
                || career.getStatus() == CareerStatus.FINISHED
                || (career.getStatus() == CareerStatus.ACCEPTED && status != CareerStatus.FINISHED)
                || (status == CareerStatus.FINISHED && career.getStatus() != CareerStatus.ACCEPTED)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Invalid career status transition");
        }
        Manager manager = managerRepository.findById(managerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Manager not found"));
        if (status == CareerStatus.ACCEPTED) {
            callTeamService("PUT", "/team/{teamId}/careers/{careerId}/managers/{managerId}",
                    career.getTeamId(), career.getId(), managerId);
            if (manager.getTeamIds() == null) manager.setTeamIds(new ArrayList<>());
            if (!manager.getTeamIds().contains(career.getTeamId())) manager.getTeamIds().add(career.getTeamId());
        } else if (status == CareerStatus.FINISHED) {
            boolean anotherActiveCareerForTeam = careerRepository.findByManagerIdOrderByYearStartDesc(managerId)
                    .stream()
                    .anyMatch(other -> !career.getId().equals(other.getId())
                            && career.getTeamId().equals(other.getTeamId())
                            && other.getStatus() == CareerStatus.ACCEPTED);
            if (!anotherActiveCareerForTeam) {
                callTeamService("DELETE", "/team/{teamId}/managers/{managerId}",
                        career.getTeamId(), null, managerId);
                if (manager.getTeamIds() != null) manager.getTeamIds().remove(career.getTeamId());
            }
        }
        career.setStatus(status);
        Career saved = careerRepository.save(career);
        managerRepository.save(manager);
        return saved;
    }
}