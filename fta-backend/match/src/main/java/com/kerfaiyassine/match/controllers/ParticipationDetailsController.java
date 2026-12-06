package com.kerfaiyassine.match.controllers;

import com.kerfaiyassine.match.dtos.ParticipationDetailsResponse;
import com.kerfaiyassine.match.services.ParticipationDetailsQueryService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/participations/match")
@RequiredArgsConstructor
@CrossOrigin
public class ParticipationDetailsController {
    private final ParticipationDetailsQueryService service;
    // create a new participation to be saved in the database and return the saved participation
    // rating is given bby agentic system and it is exchanged with it this part
    @GetMapping("/{matchId}/details")
    public List<ParticipationDetailsResponse> details(@PathVariable String matchId) {
        return service.byMatch(matchId);
    }
}
