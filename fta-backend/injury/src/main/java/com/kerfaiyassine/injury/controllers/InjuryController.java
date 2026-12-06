package com.kerfaiyassine.injury.controllers;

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
    // return responseentity and add exception handling for all methods, return 404 if not found, 400 if bad request,
    // 500 if internal server error
    // stop using create and update, write meaningful names for the methods, like createInjury, updateInjury, getInjury,
    // deleteInjury, getAllInjuries

    // get and get all are used by manager and team and player
    // creation is called automatically when in match or after training randomly, so we need a system to predict either
    // the player will be injured for a period of time or not
    private final InjuryService service;

    public InjuryController(InjuryService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<Injury> createInjury(@Valid @RequestBody InjuryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @GetMapping("/{id}")
    public Injury getInjury(@PathVariable Long id) {
        return service.get(id);
    }

    // make it paginated with sort and filter
    @GetMapping
    public List<Injury> getAllInjuries(@RequestParam(required = false) String playerId) {
        return playerId == null || playerId.isBlank() ? service.findAll() : service.findByPlayer(playerId);
    }
}
