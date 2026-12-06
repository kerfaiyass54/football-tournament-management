package com.kerfaiyassine.match.controllers;

import com.kerfaiyassine.match.entities.*;
import com.kerfaiyassine.match.services.ResultService;
import jakarta.validation.Valid;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class ResultController {
    // use response entity and exception handling to return proper status codes and messages
    // use meaningful name
    // send the result to the tournament to process the calculation of points
    // checking participations is done by organizers, teams, and players and managers
    private final ResultService service;

    @PostMapping("/results")
    @ResponseStatus(HttpStatus.CREATED)
    public Result save(@Valid @RequestBody Result r) {
        return service.save(r);
    }

    @GetMapping("/results/tournament/{id}")
    public List<Result> tournament(@PathVariable String id) {
        return service.tournament(id);
    }

    @GetMapping("/results/team/{id}")
    public List<Result> team(@PathVariable String id) {
        return service.team(id);
    }

    @PostMapping("/participations")
    @ResponseStatus(HttpStatus.CREATED)
    public Participation add(@Valid @RequestBody Participation p) {
        return service.add(p);
    }

    @GetMapping("/participations/match/{id}")
    public List<Participation> matchPlayers(@PathVariable String id) {
        return service.matchPlayers(id);
    }

    @GetMapping("/participations/player/{id}")
    public List<Participation> player(@PathVariable String id) {
        return service.playerStats(id);
    }
}
