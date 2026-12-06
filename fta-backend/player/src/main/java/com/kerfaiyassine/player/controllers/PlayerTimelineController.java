package com.kerfaiyassine.player.controllers;

import com.kerfaiyassine.player.dtos.PlayerCareerResponse;
import com.kerfaiyassine.player.dtos.PlayerTimelineEntry;
import com.kerfaiyassine.player.services.PlayerTimelineQueryService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/player")
@RequiredArgsConstructor
@CrossOrigin
public class PlayerTimelineController {
    private final PlayerTimelineQueryService service;

    @GetMapping("/{id}/calendar")
    public List<PlayerTimelineEntry> calendar(@PathVariable String id) {
        return service.calendar(id);
    }

    @GetMapping("/{id}/career")
    public PlayerCareerResponse career(@PathVariable String id) {
        return service.career(id);
    }
}
