package com.kerfaiyassine.match.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.match.dtos.DelayMatchRequest;
import com.kerfaiyassine.match.entities.Match;
import com.kerfaiyassine.match.entities.MatchStatus;
import com.kerfaiyassine.match.services.MatchService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin
@RequestMapping("/matches")
@RequiredArgsConstructor
public class MatchController {
    private final MatchService matchService;

    @PostMapping
    public ResponseEntity<Match> createMatch(@Valid @RequestBody Match match) {
        return ResponseEntity.status(HttpStatus.CREATED).body(matchService.create(match));
    }

    @GetMapping
    public ResponseEntity<List<Match>> getAllMatches() {
        return ResponseEntity.ok(matchService.all());
    }

    @GetMapping("/team/{teamId}")
    public ResponseEntity<List<Match>> getMatchesForTeam(@PathVariable String teamId) {
        return ResponseEntity.ok(matchService.teamMatches(teamId));
    }

    @GetMapping("/{matchId}")
    public ResponseEntity<Match> getMatch(@PathVariable String matchId) {
        return ResponseEntity.ok(matchService.get(matchId));
    }

    @GetMapping("/{matchId}/tickets")
    public ResponseEntity<JsonNode> getMatchTickets(@PathVariable String matchId) {
        return ResponseEntity.ok(matchService.tickets(matchId));
    }

    @GetMapping("/tournament/{tournamentId}")
    public ResponseEntity<List<Match>> getMatchesForTournament(@PathVariable String tournamentId) {
        return ResponseEntity.ok(matchService.tournament(tournamentId));
    }

    @PutMapping("/{matchId}")
    public ResponseEntity<Match> updateMatch(
            @PathVariable String matchId, @Valid @RequestBody Match match) {
        return ResponseEntity.ok(matchService.update(matchId, match));
    }

    @PatchMapping("/{matchId}/referee/{refereeId}")
    public ResponseEntity<Match> assignReferee(
            @PathVariable String matchId, @PathVariable String refereeId) {
        return ResponseEntity.ok(matchService.assignReferee(matchId, refereeId));
    }

    @PatchMapping("/{matchId}/status")
    public ResponseEntity<Match> updateMatchStatus(
            @PathVariable String matchId, @RequestParam MatchStatus status) {
        return ResponseEntity.ok(matchService.status(matchId, status));
    }

    @PatchMapping("/{matchId}/delay")
    public ResponseEntity<Match> postponeMatch(
            @PathVariable String matchId, @Valid @RequestBody DelayMatchRequest request) {
        return ResponseEntity.ok(matchService.delay(matchId, request));
    }

    @PatchMapping("/{matchId}/repeat")
    public ResponseEntity<Match> markMatchForRepetition(@PathVariable String matchId) {
        return ResponseEntity.ok(matchService.status(matchId, MatchStatus.TO_BE_REPEATED));
    }
}
