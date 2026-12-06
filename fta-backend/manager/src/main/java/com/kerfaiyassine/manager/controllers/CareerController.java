package com.kerfaiyassine.manager.controllers;

import com.kerfaiyassine.manager.dtos.CareerDTO;
import com.kerfaiyassine.manager.entities.Career;
import com.kerfaiyassine.manager.enums.CareerStatus;
import com.kerfaiyassine.manager.services.CareerService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/manager/careers")
@RequiredArgsConstructor
@CrossOrigin
public class CareerController {

    // creation is done by team and the manager can see the offers and accept or refuse them
    // get manager careers is done by team and manager
    //

    // use responseentity and exception handling for better error management and response customization
    private final CareerService careerService;

    // when the manager mark it a seen it will be pending and when the manager accept it will be accepted and when the
    // manager refuse it will be refused and when the manager cancel it will be cancelled
    @PostMapping("/offers")
    @ResponseStatus(HttpStatus.CREATED)
    public Career createOffer(@Valid @RequestBody CareerDTO request) {
        return careerService.createOffer(request);
    }

    @GetMapping("/managers/{managerId}")
    public List<Career> getManagerCareers(@PathVariable String managerId) {
        return careerService.findByManager(managerId);
    }

    // this is by the team
    @GetMapping("/managers/{managerId}/history")
    public List<Career> getManagerCareerHistory(@PathVariable String managerId) {
        return careerService.historyByManager(managerId);
    }

    @GetMapping("/teams/{teamId}")
    public List<Career> getTeamCareerOffers(@PathVariable String teamId) {
        return careerService.findByTeam(teamId);
    }

    // this is either auto or by the team
    @PatchMapping("/{careerId}/managers/{managerId}/status")
    public Career changeStatus(
            @PathVariable String careerId, @PathVariable String managerId, @RequestParam CareerStatus status) {
        return careerService.changeStatus(careerId, managerId, status);
    }
}
