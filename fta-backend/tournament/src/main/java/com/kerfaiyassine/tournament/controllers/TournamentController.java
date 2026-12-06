package com.kerfaiyassine.tournament.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.tournament.dtos.TournamentDashboardResponse;
import com.kerfaiyassine.tournament.dtos.TournamentRequest;
import com.kerfaiyassine.tournament.entities.Tournament;
import com.kerfaiyassine.tournament.services.TournamentDashboardService;
import com.kerfaiyassine.tournament.services.TournamentService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/tournaments")
@RequiredArgsConstructor
@CrossOrigin
public class TournamentController {
    // this is for the organizers
    // getting is for teams, players etc
    private final TournamentService service;
    private final TournamentDashboardService dashboardService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Tournament create(@Valid @RequestBody TournamentRequest r) {
        return service.create(r);
    }

    @GetMapping
    public List<Tournament> all() {
        return service.all();
    }

    @GetMapping("/dashboard")
    public TournamentDashboardResponse dashboard() {
        return dashboardService.getDashboard();
    }

    @GetMapping("/{id}")
    public Tournament get(@PathVariable String id) {
        return service.get(id);
    }

    @PutMapping("/{id}")
    public Tournament update(@PathVariable String id, @Valid @RequestBody TournamentRequest r) {
        return service.update(id, r);
    }

    @PatchMapping("/{id}/cancel")
    public Tournament cancel(@PathVariable String id) {
        return service.cancel(id);
    }

    @PostMapping("/{id}/teams/{teamId}")
    public Tournament assign(@PathVariable String id, @PathVariable String teamId) {
        return service.assignTeam(id, teamId);
    }

    @PostMapping("/{id}/groups")
    public Tournament groups(@PathVariable String id, @RequestBody List<List<String>> groups) {
        return service.saveGroups(id, groups);
    }

    @GetMapping("/{id}/standings")
    public List<com.kerfaiyassine.tournament.entities.GroupInclude> standings(@PathVariable String id) {
        return service.standings(id);
    }

    @PostMapping("/{id}/publish")
    public Tournament publish(@PathVariable String id) {
        return service.publish(id);
    }

    @GetMapping("/teams/search")
    public JsonNode searchTeams(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return service.searchTeams(city, year, status, page, size);
    }
}
