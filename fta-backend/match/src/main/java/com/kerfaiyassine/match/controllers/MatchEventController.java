package com.kerfaiyassine.match.controllers;

import com.kerfaiyassine.match.dtos.RecordMatchEventRequest;
import com.kerfaiyassine.match.entities.Match;
import com.kerfaiyassine.match.entities.MatchEvent;
import com.kerfaiyassine.match.services.MatchEventService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin
@RequestMapping("/matches/{matchId}")
@RequiredArgsConstructor
public class MatchEventController {
    // starting is by the referee
    // events is for supporters and referee and ame for events
    private final MatchEventService service;

    @PostMapping("/kickoff")
    public Match start(@PathVariable String matchId) {
        return service.start(matchId);
    }

    @PostMapping("/events")
    @ResponseStatus(HttpStatus.CREATED)
    public MatchEvent record(@PathVariable String matchId, @Valid @RequestBody RecordMatchEventRequest request) {
        return service.record(matchId, request);
    }

    @GetMapping("/events")
    public List<MatchEvent> events(@PathVariable String matchId) {
        return service.events(matchId);
    }
}
