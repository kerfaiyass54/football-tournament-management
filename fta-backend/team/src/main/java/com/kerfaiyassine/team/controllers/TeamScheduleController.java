package com.kerfaiyassine.team.controllers;

import com.kerfaiyassine.team.dto.TeamScheduleResponse;
import com.kerfaiyassine.team.services.TeamScheduleService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/team/{teamId}/schedule")
@RequiredArgsConstructor
@CrossOrigin
public class TeamScheduleController {
    private final TeamScheduleService scheduleService;

    //this is for the team, it uses kakfa to get dates and events from many services

    @GetMapping
    public TeamScheduleResponse getSchedule(
            @PathVariable String teamId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return scheduleService.getSchedule(teamId, from, to);
    }
}
