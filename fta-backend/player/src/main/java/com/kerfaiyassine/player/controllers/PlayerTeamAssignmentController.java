package com.kerfaiyassine.player.controllers;

import com.kerfaiyassine.player.entities.Player;
import com.kerfaiyassine.player.services.PlayerTeamAssignmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/player/{playerId}/team/{teamId}")
@RequiredArgsConstructor
@CrossOrigin
public class PlayerTeamAssignmentController {
    private final PlayerTeamAssignmentService assignmentService;

    //those are done automatically and they should also auto. change any relevant status

    @PutMapping
    public Player assign(@PathVariable String playerId, @PathVariable String teamId) {
        return assignmentService.assign(playerId, teamId);
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unassign(@PathVariable String playerId, @PathVariable String teamId) {
        assignmentService.unassign(playerId, teamId);
    }
}
