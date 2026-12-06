package com.kerfaiyassine.manager.controllers;

import com.kerfaiyassine.manager.entities.Manager;
import com.kerfaiyassine.manager.services.ManagerTeamAssignmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/manager/{managerId}/teams/{teamId}")
@RequiredArgsConstructor
@CrossOrigin
public class ManagerTeamAssignmentController {
    private final ManagerTeamAssignmentService assignmentService;

    //those are ran automatically according to the offer process between the team and manager

    @PutMapping
    public Manager assign(@PathVariable String managerId, @PathVariable String teamId) {
        return assignmentService.assign(managerId, teamId);
    }

    @DeleteMapping
    public Manager unassign(@PathVariable String managerId, @PathVariable String teamId) {
        return assignmentService.unassign(managerId, teamId);
    }
}
