package com.kerfaiyassine.player.controllers;

import com.kerfaiyassine.player.enums.PlayerSituation;
import com.kerfaiyassine.player.services.PlayerRosterStatusService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/player")
@RequiredArgsConstructor
@CrossOrigin
public class PlayerRosterStatusController {
    private final PlayerRosterStatusService service;

    // this one above is for the manager and player according to the situation we need

    @PatchMapping("/{id}/situation")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changeSituation(@PathVariable String id, @RequestParam PlayerSituation situation) {
        service.changeSituation(id, situation);
    }

    // this is for the team
    @PatchMapping("/{id}/release")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void release(@PathVariable String id) {
        service.release(id);
    }
}
