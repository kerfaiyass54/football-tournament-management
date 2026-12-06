package com.kerfaiyassine.match.controllers;

import com.kerfaiyassine.match.dtos.RefereeMatchDetailsResponse;
import com.kerfaiyassine.match.dtos.RefereeTournamentSummaryResponse;
import com.kerfaiyassine.match.services.RefereeMatchQueryService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin
@RequestMapping("/matches/referee")
@RequiredArgsConstructor
public class RefereeMatchController {
    private final RefereeMatchQueryService queryService;

    @GetMapping("/{refereeId}/tournaments")
    public List<RefereeTournamentSummaryResponse> tournaments(@PathVariable String refereeId) {
        return queryService.tournamentsByReferee(refereeId);
    }

    @GetMapping("/{refereeId}/details")
    public List<RefereeMatchDetailsResponse> assignedMatches(@PathVariable String refereeId) {
        return queryService.byReferee(refereeId);
    }
}
