package com.kerfaiyassine.match.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.match.dtos.DelayMatchRequest;
import com.kerfaiyassine.match.entities.*;
import com.kerfaiyassine.match.services.MatchService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin
@RequestMapping("/matches")
@RequiredArgsConstructor
public class MatchController {
    private final MatchService service;

    // use response entity and exception handling to return proper status codes and messages
    // use meaningful name
    // match status is managed automatically according to any process

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Match create(@Valid @RequestBody Match m) {
        return service.create(m);
    }

    @GetMapping
    public List<Match> all() {
        return service.all();
    }

    @GetMapping("/team/{teamId}")
    public List<Match> teamMatches(@PathVariable String teamId) {
        return service.teamMatches(teamId);
    }

    @GetMapping("/{id}")
    public Match get(@PathVariable String id) {
        return service.get(id);
    }

    @GetMapping("/{id}/tickets")
    public JsonNode tickets(@PathVariable String id) {
        return service.tickets(id);
    }

    @GetMapping("/tournament/{id}")
    public List<Match> tournament(@PathVariable String id) {
        return service.tournament(id);
    }

    @PutMapping("/{id}")
    public Match update(@PathVariable String id, @Valid @RequestBody Match m) {
        return service.update(id, m);
    }

    @PatchMapping("/{id}/referee/{refereeId}")
    public Match assignReferee(@PathVariable String id, @PathVariable String refereeId) {
        return service.assignReferee(id, refereeId);
    }

    @PatchMapping("/{id}/status")
    public Match status(@PathVariable String id, @RequestParam MatchStatus status) {
        return service.status(id, status);
    }

    @PatchMapping("/{id}/delay")
    public Match delay(@PathVariable String id, @Valid @RequestBody DelayMatchRequest r) {
        return service.delay(id, r);
    }

    @PatchMapping("/{id}/repeat")
    public Match repeat(@PathVariable String id) {
        return service.status(id, MatchStatus.TO_BE_REPEATED);
    }
}
