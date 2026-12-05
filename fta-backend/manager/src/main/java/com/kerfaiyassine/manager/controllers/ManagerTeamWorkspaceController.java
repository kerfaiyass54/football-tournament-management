package com.kerfaiyassine.manager.controllers;

import com.kerfaiyassine.manager.dtos.ManagerTeamWorkspaceResponse;
import com.kerfaiyassine.manager.services.ManagerTeamWorkspaceService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/manager")
@RequiredArgsConstructor
@CrossOrigin
public class ManagerTeamWorkspaceController {
    private final ManagerTeamWorkspaceService service;
    @GetMapping("/{managerId}/teams")
    public List<ManagerTeamWorkspaceResponse> teams(@PathVariable String managerId) {
        return service.teams(managerId);
    }
}
