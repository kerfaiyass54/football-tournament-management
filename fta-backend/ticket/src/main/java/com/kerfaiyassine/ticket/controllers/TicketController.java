package com.kerfaiyassine.ticket.controllers;

import com.kerfaiyassine.ticket.dtos.BuyTicketRequest;
import com.kerfaiyassine.ticket.entities.*;
import com.kerfaiyassine.ticket.services.TicketService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/tickets")
@RequiredArgsConstructor
public class TicketController {
    // all used by the organizer except for buying it is for supporters
    // getting s for supporters and organizers
    private final TicketService service;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Ticket create(@Valid @RequestBody Ticket t) {
        return service.create(t);
    }

    @GetMapping
    public List<Ticket> all() {
        return service.all();
    }

    @GetMapping("/{id}")
    public Ticket get(@PathVariable String id) {
        return service.get(id);
    }

    @GetMapping("/match/{matchId}")
    public List<Ticket> byMatch(@PathVariable String matchId) {
        return service.byMatch(matchId);
    }

    @PutMapping("/{id}")
    public Ticket update(@PathVariable String id, @Valid @RequestBody Ticket t) {
        return service.update(id, t);
    }

    @PostMapping("/{id}/buy")
    @ResponseStatus(HttpStatus.CREATED)
    public Buying buy(@PathVariable String id, @Valid @RequestBody BuyTicketRequest r) {
        return service.buy(id, r);
    }
}
