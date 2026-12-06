package com.kerfaiyassine.player.controllers;

import com.kerfaiyassine.player.dtos.TransfertCreateRequest;
import com.kerfaiyassine.player.dtos.PlayerTransferResponse;
import com.kerfaiyassine.player.dtos.TeamTransferDecisionRequest;
import com.kerfaiyassine.player.entities.Player;
import com.kerfaiyassine.player.entities.Transfert;
import com.kerfaiyassine.player.services.TransfertService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/transfers")
@CrossOrigin
@RequiredArgsConstructor
@Validated
public class TransfertController {
    private final TransfertService transfertService;

    @PostMapping
    public ResponseEntity<Transfert> create(@Valid @RequestBody TransfertCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(transfertService.create(request));
    }

    @GetMapping("/{transferId}")
    public Transfert findById(@PathVariable String transferId) {
        return transfertService.findById(transferId);
    }

    @GetMapping("/players/{playerId}")
    public List<PlayerTransferResponse> findByPlayer(@PathVariable String playerId) {
        return transfertService.findPlayerOfferDetails(playerId);
    }

    @GetMapping("/teams/{teamId}")
    public Page<Transfert> findByTeam(@PathVariable String teamId,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size,
            @RequestParam(defaultValue = "transferDate,desc") String[] sort) {
        Sort sorting = Sort.by(java.util.Arrays.stream(sort).map(value -> {
            String[] parts = value.split(",", 2);
            return new Sort.Order(parts.length > 1 && "desc".equalsIgnoreCase(parts[1]) ? Sort.Direction.DESC : Sort.Direction.ASC, parts[0]);
        }).toList());
        return transfertService.findForTeam(teamId, PageRequest.of(page, size, sorting));
    }

    @PatchMapping("/{transferId}/players/{playerId}/decision")
    public Transfert playerDecision(@PathVariable String transferId, @PathVariable String playerId,
                                    @RequestParam boolean accepted) {
        return transfertService.decideByPlayer(transferId, playerId, accepted);
    }

    @PatchMapping("/{transferId}/team-decision")
    public Transfert teamDecision(@PathVariable String transferId,
                                  @Valid @RequestBody TeamTransferDecisionRequest request) {
        return transfertService.decideByTeam(transferId, request.teamId(), request.action());
    }

    @DeleteMapping("/players/{playerId}/{transferId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cancel(@PathVariable String playerId, @PathVariable String transferId) {
        transfertService.cancel(playerId, transferId);
    }

    @GetMapping("/players/search")
    public Page<Player> searchPlayers(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String nationality,
            @RequestParam(required = false) String position,
            @RequestParam(required = false) @Min(0) Integer minAbility,
            @RequestParam(required = false) @Min(0) Integer maxAbility,
            @RequestParam(required = false) String excludeTeamId,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size,
            @RequestParam(defaultValue = "marketValue,desc") String[] sort) {
        if (minAbility != null && maxAbility != null && minAbility > maxAbility) {
            throw new org.springframework.web.server.ResponseStatusException(HttpStatus.BAD_REQUEST, "minAbility must not exceed maxAbility");
        }
        Sort sorting = Sort.by(java.util.Arrays.stream(sort).map(value -> {
            String[] parts = value.split(",", 2);
            return new Sort.Order(parts.length > 1 && "desc".equalsIgnoreCase(parts[1]) ? Sort.Direction.DESC : Sort.Direction.ASC, parts[0]);
        }).toList());
        return transfertService.searchPlayers(name, nationality, position, minAbility, maxAbility, excludeTeamId, PageRequest.of(page, size, sorting));
    }
}
