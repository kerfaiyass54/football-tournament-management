package com.kerfaiyassine.player.controllers;

import com.kerfaiyassine.player.dtos.PlayerStatisticsResponse;
import com.kerfaiyassine.player.services.PlayerStatisticsQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/player")
@RequiredArgsConstructor
@CrossOrigin
public class PlayerStatisticsController {
    private final PlayerStatisticsQueryService statisticsService;

    @GetMapping("/{id}/statistics")
    public PlayerStatisticsResponse statistics(@PathVariable String id) {
        return statisticsService.statistics(id);
    }
}
