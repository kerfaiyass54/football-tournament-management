package com.kerfaiyassine.tournament.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.tournament.services.TournamentOrchestrator;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/tournaments/{tournamentId}/orchestration")
@RequiredArgsConstructor
public class TournamentOrchestrationController {
    // those are done automatically according to the results dates and other systems
    private final TournamentOrchestrator orchestrator;

    public record GenerateRequest(int groups, int knockoutQualifiers, List<String> stadiumIds) {}

    public record WinnerRequest(int completedMatchNumber, String winnerTeamId) {}

    @PostMapping("/fixtures")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> generate(@PathVariable String tournamentId, @RequestBody GenerateRequest r) {
        return orchestrator.generate(tournamentId, r.groups(), r.knockoutQualifiers(), r.stadiumIds());
    }

    @PostMapping("/qualifiers")
    public List<String> qualifiers(
            @PathVariable String tournamentId, @RequestParam(defaultValue = "2") int teamsPerGroup) {
        return orchestrator.seedKnockout(tournamentId, teamsPerGroup);
    }

    @PostMapping("/winner")
    public JsonNode winner(@PathVariable String tournamentId, @RequestBody WinnerRequest r) {
        return orchestrator.advanceWinner(tournamentId, r.completedMatchNumber(), r.winnerTeamId());
    }
}
