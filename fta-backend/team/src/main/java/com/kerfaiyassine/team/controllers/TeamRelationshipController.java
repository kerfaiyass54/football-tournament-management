package com.kerfaiyassine.team.controllers;

import com.kerfaiyassine.team.dto.TeamDTO;
import com.kerfaiyassine.team.services.TeamRelationshipService;
import com.kerfaiyassine.team.services.TeamService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/team/{teamId}")
@RequiredArgsConstructor
@CrossOrigin
public class TeamRelationshipController {

    // this is for the team relationships with players, managers and stadiums, it will handle the linking and unlinking
    // of these entities to a team
    private final TeamRelationshipService relationships;
    private final TeamService teamService;

    @PutMapping("/players/{playerId}")
    public TeamDTO linkPlayer(@PathVariable String teamId, @PathVariable String playerId) {
        relationships.linkPlayer(teamId, playerId);
        return teamService.get(teamId);
    }

    @DeleteMapping("/players/{playerId}")
    public TeamDTO unlinkPlayer(@PathVariable String teamId, @PathVariable String playerId) {
        relationships.unlinkPlayer(teamId, playerId);
        return teamService.get(teamId);
    }

    @PutMapping("/managers/{managerId}")
    public TeamDTO linkManager(@PathVariable String teamId, @PathVariable String managerId) {
        relationships.linkManager(teamId, managerId);
        return teamService.get(teamId);
    }

    @DeleteMapping("/managers/{managerId}")
    public TeamDTO unlinkManager(@PathVariable String teamId, @PathVariable String managerId) {
        relationships.unlinkManager(teamId, managerId);
        return teamService.get(teamId);
    }

    @PutMapping("/stadium/{stadiumId}")
    public TeamDTO linkStadium(@PathVariable String teamId, @PathVariable String stadiumId) {
        relationships.linkStadium(teamId, stadiumId);
        return teamService.get(teamId);
    }

    @DeleteMapping("/stadium/{stadiumId}")
    public TeamDTO unlinkStadium(@PathVariable String teamId, @PathVariable String stadiumId) {
        relationships.unlinkStadium(teamId, stadiumId);
        return teamService.get(teamId);
    }
}
