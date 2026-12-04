package com.kerfaiyassine.manager.controllers;

import com.kerfaiyassine.manager.dtos.ManagerOfferRequest;
import com.kerfaiyassine.manager.entities.Career;
import com.kerfaiyassine.manager.entities.ManagerOffer;
import com.kerfaiyassine.manager.enums.ManagerOfferStatus;
import com.kerfaiyassine.manager.services.ManagerOfferService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/manager")
@RequiredArgsConstructor
@CrossOrigin
@Validated
public class ManagerOfferController {
    private final ManagerOfferService offerService;

    @PostMapping("/offers")
    @ResponseStatus(HttpStatus.CREATED)
    public ManagerOffer createOffer(@Valid @RequestBody ManagerOfferRequest request) { return offerService.create(request); }

    @GetMapping("/offers/managers/{managerId}")
    public List<ManagerOffer> getManagerOffers(@PathVariable String managerId) { return offerService.byManager(managerId); }

    @GetMapping("/offers/teams/{teamId}")
    public List<ManagerOffer> getTeamOffers(@PathVariable String teamId) { return offerService.byTeam(teamId); }

    @PatchMapping("/offers/{offerId}/managers/{managerId}/decision")
    public ManagerOffer decide(@PathVariable String managerId, @PathVariable String offerId,
                               @RequestParam ManagerOfferStatus decision) {
        return offerService.decide(managerId, offerId, decision);
    }

    @GetMapping("/careers/managers/{managerId}/history")
    public List<Career> careerHistory(@PathVariable String managerId) { return offerService.careerHistory(managerId); }

    @GetMapping("/careers/{careerId}/managers/{managerId}")
    public Career getCareer(@PathVariable String managerId, @PathVariable String careerId) {
        return offerService.getCareer(managerId, careerId);
    }
}
