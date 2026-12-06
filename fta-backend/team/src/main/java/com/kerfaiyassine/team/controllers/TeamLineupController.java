package com.kerfaiyassine.team.controllers;

import com.kerfaiyassine.team.dto.TeamLineupRequest;
import com.kerfaiyassine.team.dto.TeamLineupResponse;
import com.kerfaiyassine.team.services.TeamLineupService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/team/{teamId}/matches/{matchId}/lineup")
@RequiredArgsConstructor
@CrossOrigin
public class TeamLineupController {
    private final TeamLineupService service;
    @GetMapping public TeamLineupResponse get(@PathVariable String teamId, @PathVariable String matchId) { return service.get(teamId, matchId); }
    @PutMapping public TeamLineupResponse save(@PathVariable String teamId, @PathVariable String matchId, @Valid @RequestBody TeamLineupRequest request) { return service.save(teamId, matchId, request); }
}
