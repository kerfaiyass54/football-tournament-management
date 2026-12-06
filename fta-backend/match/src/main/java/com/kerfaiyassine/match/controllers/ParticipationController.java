package com.kerfaiyassine.match.controllers;

import com.kerfaiyassine.match.dtos.ParticipationDetailsResponse;
import com.kerfaiyassine.match.entities.Participation;
import com.kerfaiyassine.match.services.ParticipationDetailsQueryService;
import com.kerfaiyassine.match.services.ResultService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/participations")
@RequiredArgsConstructor
public class ParticipationController {
    private final ResultService participationService;
    private final ParticipationDetailsQueryService detailsQueryService;

    @PostMapping
    public ResponseEntity<Participation> createParticipation(@Valid @RequestBody Participation participation) {
        return ResponseEntity.status(HttpStatus.CREATED).body(participationService.add(participation));
    }

    @GetMapping("/match/{matchId}")
    public ResponseEntity<List<Participation>> getMatchParticipations(@PathVariable String matchId) {
        return ResponseEntity.ok(participationService.matchPlayers(matchId));
    }

    @GetMapping("/player/{playerId}")
    public ResponseEntity<List<Participation>> getPlayerParticipations(@PathVariable String playerId) {
        return ResponseEntity.ok(participationService.playerStats(playerId));
    }

    @GetMapping("/match/{matchId}/details")
    public ResponseEntity<List<ParticipationDetailsResponse>> getMatchParticipationDetails(
            @PathVariable String matchId) {
        return ResponseEntity.ok(detailsQueryService.byMatch(matchId));
    }
}
