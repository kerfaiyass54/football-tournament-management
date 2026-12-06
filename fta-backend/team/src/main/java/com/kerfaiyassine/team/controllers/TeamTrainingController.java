package com.kerfaiyassine.team.controllers;

import com.kerfaiyassine.team.dto.TeamTrainingSessionDTO;
import com.kerfaiyassine.team.dto.TeamTrainingStatisticsResponse;
import com.kerfaiyassine.team.services.TeamTrainingService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/team/{teamId}/trainings")
@RequiredArgsConstructor
@CrossOrigin
public class TeamTrainingController {
    private final TeamTrainingService trainingService;

    // used by team, player and manager to get training sessions of a team, with pagination and optional search

    @GetMapping
    public Page<TeamTrainingSessionDTO> getSessions(
            @PathVariable String teamId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "6") int size,
            @RequestParam(required = false) String search) {
        return trainingService.getSessions(teamId, page, size, search);
    }

    @GetMapping("/statistics")
    public TeamTrainingStatisticsResponse getStatistics(@PathVariable String teamId) {
        return trainingService.getStatistics(teamId);
    }
}
