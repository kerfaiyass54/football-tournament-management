package com.kerfaiyassine.supporter.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.supporter.DTOs.*;
import com.kerfaiyassine.supporter.entities.Location;
import com.kerfaiyassine.supporter.services.SupporterPortalService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/portal")
@RequiredArgsConstructor
@CrossOrigin
public class SupporterPortalController {
    // this is for the supporter
    private final SupporterPortalService service;

    @PutMapping("/{id}")
    public SupporterProfileDTO update(@PathVariable String id, @Valid @RequestBody SupporterUpdateRequest request) {
        return service.update(id, request);
    }

    @PatchMapping("/{id}/location")
    public SupporterProfileDTO updateLocation(
            @PathVariable String id, @Valid @RequestBody LocationUpdateRequest request) {
        return service.updateLocation(id, request);
    }

    @GetMapping("/locations")
    public List<Location> locations() {
        return service.locations();
    }

    @GetMapping("/locations/{locationId}")
    public Location location(@PathVariable String locationId) {
        return service.location(locationId);
    }

    @GetMapping("/matches")
    public JsonNode matches() {
        return service.matches();
    }

    @GetMapping("/matches/details")
    public List<JsonNode> matchDetails() {
        return service.matchDetails();
    }

    @GetMapping("/tournaments")
    public JsonNode tournaments() {
        return service.tournaments();
    }

    @GetMapping("/tournaments/details")
    public List<JsonNode> tournamentDetails() {
        return service.tournamentDetails();
    }

    @GetMapping("/tickets")
    public List<JsonNode> tickets() {
        return service.availableTickets();
    }

    @GetMapping("/teams")
    public JsonNode teams(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        if (page < 0 || size < 1 || size > 100)
            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid pagination");
        return service.teams(page, size);
    }

    @PostMapping("/{supporterId}/tickets/{ticketId}/purchase")
    @ResponseStatus(HttpStatus.CREATED)
    public JsonNode buyTicket(
            @PathVariable String supporterId,
            @PathVariable String ticketId,
            @Valid @RequestBody TicketPurchaseRequest request) {
        return service.buyTicket(supporterId, ticketId, request);
    }
}
