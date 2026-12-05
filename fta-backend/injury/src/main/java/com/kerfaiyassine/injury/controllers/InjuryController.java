package com.kerfaiyassine.injury.controllers;

import com.kerfaiyassine.injury.dtos.InjuryRequest;
import com.kerfaiyassine.injury.entities.Injury;
import com.kerfaiyassine.injury.services.InjuryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/injuries")
public class InjuryController {
    private final InjuryService service;

    public InjuryController(InjuryService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<Injury> create(@Valid @RequestBody InjuryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @GetMapping("/{id}")
    public Injury get(@PathVariable Long id) {
        return service.get(id);
    }

    @GetMapping
    public List<Injury> getAll(@RequestParam(required = false) String playerId) {
        return playerId == null || playerId.isBlank() ? service.findAll() : service.findByPlayer(playerId);
    }

    @PutMapping("/{id}")
    public Injury update(@PathVariable Long id, @Valid @RequestBody InjuryRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
