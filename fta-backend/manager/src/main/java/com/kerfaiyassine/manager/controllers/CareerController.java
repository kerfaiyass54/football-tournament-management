package com.kerfaiyassine.manager.controllers;

import com.kerfaiyassine.manager.dtos.CareerDTO;
import com.kerfaiyassine.manager.entities.Career;
import com.kerfaiyassine.manager.enums.CareerStatus;
import com.kerfaiyassine.manager.services.CareerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/manager/careers")
@RequiredArgsConstructor
@CrossOrigin
public class CareerController {
    private final CareerService careerService;

    @PostMapping("/offers")
    @ResponseStatus(HttpStatus.CREATED)
    public Career createOffer(@Valid @RequestBody CareerDTO request) {
        return careerService.createOffer(request);
    }

    @GetMapping("/managers/{managerId}")
    public List<Career> getManagerCareers(@PathVariable String managerId) {
        return careerService.findByManager(managerId);
    }

    @GetMapping("/teams/{teamId}")
    public List<Career> getTeamCareerOffers(@PathVariable String teamId) {
        return careerService.findByTeam(teamId);
    }

    @PatchMapping("/{careerId}/managers/{managerId}/status")
    public Career changeStatus(@PathVariable String careerId, @PathVariable String managerId,
                               @RequestParam CareerStatus status) {
        return careerService.changeStatus(careerId, managerId, status);
    }
}
