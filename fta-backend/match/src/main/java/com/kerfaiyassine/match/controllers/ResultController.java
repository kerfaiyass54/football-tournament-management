package com.kerfaiyassine.match.controllers;

import com.kerfaiyassine.match.entities.Result;
import com.kerfaiyassine.match.services.ResultService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/results")
@RequiredArgsConstructor
public class ResultController {
    private final ResultService resultService;

    @PostMapping
    public ResponseEntity<Result> createCompletedMatchResult(@Valid @RequestBody Result result) {
        return ResponseEntity.status(HttpStatus.CREATED).body(resultService.save(result));
    }

    @GetMapping("/tournament/{tournamentId}")
    public ResponseEntity<List<Result>> getTournamentResults(@PathVariable String tournamentId) {
        return ResponseEntity.ok(resultService.tournament(tournamentId));
    }

    @GetMapping("/team/{teamId}")
    public ResponseEntity<List<Result>> getTeamResults(@PathVariable String teamId) {
        return ResponseEntity.ok(resultService.team(teamId));
    }

    @GetMapping("/team/{teamId}/{resultId}")
    public ResponseEntity<Result> getTeamResult(
            @PathVariable String teamId, @PathVariable String resultId) {
        return ResponseEntity.ok(resultService.findForTeam(teamId, resultId));
    }
}
