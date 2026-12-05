package com.kerfaiyassine.team.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.team.dto.TeamTransferDecisionRequest;
import com.kerfaiyassine.team.services.TeamTransferService;
import com.kerfaiyassine.player.dtos.TransfertCreateRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/team/{teamId}/transfers")
@RequiredArgsConstructor
@CrossOrigin
public class TeamTransferController {
    private final TeamTransferService transferService;

    @GetMapping
    public JsonNode getTransfers(@PathVariable String teamId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return transferService.getTransfers(teamId, page, size);
    }

    @GetMapping("/players/search")
    public JsonNode searchPlayers(@PathVariable String teamId,
            @RequestParam(required = false) String name,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return transferService.searchPlayers(teamId, name, page, size);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public JsonNode create(@PathVariable String teamId, @Valid @RequestBody TransfertCreateRequest request) {
        return transferService.create(teamId, request);
    }

    @PatchMapping("/{transferId}/decision")
    public JsonNode decide(@PathVariable String teamId, @PathVariable String transferId,
                           @Valid @RequestBody TeamTransferDecisionRequest request) {
        return transferService.decide(teamId, transferId, request);
    }
}
