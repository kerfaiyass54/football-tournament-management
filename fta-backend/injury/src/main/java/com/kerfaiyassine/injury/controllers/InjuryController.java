package com.kerfaiyassine.injury.controllers;

import com.kerfaiyassine.injury.dtos.InjuryCureRequest;
import com.kerfaiyassine.injury.dtos.InjuryRequest;
import com.kerfaiyassine.injury.entities.Injury;
import com.kerfaiyassine.injury.services.InjuryService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/injuries")
@CrossOrigin
public class InjuryController {
    private final InjuryService injuryService;
    public InjuryController(InjuryService injuryService) { this.injuryService = injuryService; }

    @PostMapping
    public ResponseEntity<Injury> createInjury(@Valid @RequestBody InjuryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(injuryService.create(request));
    }
    @GetMapping("/{injuryId}")
    public ResponseEntity<Injury> getInjury(@PathVariable Long injuryId) {
        return ResponseEntity.ok(injuryService.get(injuryId));
    }
    @GetMapping("/teams/{teamId}/current")
    public ResponseEntity<List<Injury>> getCurrentTeamInjuries(@PathVariable String teamId) {
        return ResponseEntity.ok(injuryService.findCurrentByTeam(teamId));
    }
    @PostMapping("/{injuryId}/cure")
    public ResponseEntity<Injury> startCure(@PathVariable Long injuryId, @Valid @RequestBody InjuryCureRequest request) {
        return ResponseEntity.ok(injuryService.startCure(injuryId, request));
    }
    @PostMapping("/{injuryId}/finish-cure")
    public ResponseEntity<Injury> finishCure(@PathVariable Long injuryId) {
        return ResponseEntity.ok(injuryService.finishCure(injuryId));
    }
    @GetMapping
    public ResponseEntity<List<Injury>> getInjuries(@RequestParam(required = false) String playerId) {
        List<Injury> injuries = playerId == null || playerId.isBlank()
                ? injuryService.findAll() : injuryService.findByPlayer(playerId);
        return ResponseEntity.ok(injuries);
    }
}