package com.kerfaiyassine.match.controllers;

import com.kerfaiyassine.match.dtos.TournamentMatchDetailsResponse;
import com.kerfaiyassine.match.services.TournamentMatchQueryService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/matches/tournament")
@RequiredArgsConstructor
@CrossOrigin
public class TournamentMatchDetailsController {
    private final TournamentMatchQueryService service;
    // use response entity and exception handling to return proper status codes and messages
    // use meaningful name

    @GetMapping("/{tournamentId}/details")
    public List<TournamentMatchDetailsResponse> details(@PathVariable String tournamentId) {
        return service.byTournament(tournamentId);
    }
}
