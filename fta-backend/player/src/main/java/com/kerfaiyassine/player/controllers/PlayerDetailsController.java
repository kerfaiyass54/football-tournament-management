package com.kerfaiyassine.player.controllers;

import com.kerfaiyassine.player.dtos.PlayerDetailsResponse;
import com.kerfaiyassine.player.services.PlayerDetailsQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/player")
@RequiredArgsConstructor
@CrossOrigin
public class PlayerDetailsController {
    // this is for all
    private final PlayerDetailsQueryService detailsService;

    @GetMapping("/{id}/details")
    public PlayerDetailsResponse details(@PathVariable String id) {
        return detailsService.getDetails(id);
    }
}
