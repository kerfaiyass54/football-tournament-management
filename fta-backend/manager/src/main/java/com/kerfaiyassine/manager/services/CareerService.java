package com.kerfaiyassine.manager.services;

import com.kerfaiyassine.manager.dtos.CareerDTO;
import com.kerfaiyassine.manager.entities.Career;
import com.kerfaiyassine.manager.entities.Manager;
import com.kerfaiyassine.manager.enums.CareerStatus;
import com.kerfaiyassine.manager.repositories.CareerRepository;
import com.kerfaiyassine.manager.repositories.ManagerRepository;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class CareerService {
    private final CareerRepository careerRepository;
    private final ManagerRepository managerRepository;

    public Career createOffer(CareerDTO request) {
        Manager manager = managerRepository.findById(request.getManagerId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Manager not found"));
        Career career = Career.builder()
                .managerId(request.getManagerId())
                .teamId(request.getTeamId())
                .duration(request.getDuration())
                .yearStart(request.getYearStart())
                .renewable(request.isRenewable())
                .status(CareerStatus.ASKED)
                .build();
        Career saved = careerRepository.save(career);
        if (manager.getCareerIds() == null) manager.setCareerIds(new ArrayList<>());
        manager.getCareerIds().add(saved.getId());
        managerRepository.save(manager);
        return saved;
    }

    public List<Career> findByManager(String managerId) {
        if (!managerRepository.existsById(managerId))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Manager not found");
        return careerRepository.findByManagerIdOrderByYearStartDesc(managerId);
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
        career.setStatus(status);
        Career saved = careerRepository.save(career);
        if (status == CareerStatus.ACCEPTED || status == CareerStatus.FINISHED) {
            Manager manager = managerRepository.findById(managerId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Manager not found"));
            if (manager.getTeamIds() == null) manager.setTeamIds(new ArrayList<>());
            if (status == CareerStatus.ACCEPTED && !manager.getTeamIds().contains(career.getTeamId())) {
                manager.getTeamIds().add(career.getTeamId());
                managerRepository.save(manager);
            } else if (status == CareerStatus.FINISHED && manager.getTeamIds().remove(career.getTeamId())) {
                managerRepository.save(manager);
            }
        }
        return saved;
    }
}