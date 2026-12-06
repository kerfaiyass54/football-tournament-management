package com.kerfaiyassine.match.controllers;

import com.kerfaiyassine.match.dtos.TeamMatchDetailsResponse;
import com.kerfaiyassine.match.services.TeamMatchQueryService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/matches/team")
@RequiredArgsConstructor
@CrossOrigin
public class TeamMatchDetailsController {
    // use response entity and exception handling to return proper status codes and messages
    // use meaningful name
    private final TeamMatchQueryService service;

    @GetMapping("/{teamId}/details")
    public List<TeamMatchDetailsResponse> byTeam(@PathVariable String teamId) {
        return service.byTeam(teamId);
    }
}
