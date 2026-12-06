package com.kerfaiyassine.player.controllers;

import com.kerfaiyassine.player.dtos.ContractRenewalRequest;
import com.kerfaiyassine.player.dtos.PlayerDTO;
import com.kerfaiyassine.player.entities.Contract;
import com.kerfaiyassine.player.services.TeamPlayerService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/player")
@CrossOrigin
@RequiredArgsConstructor
@Validated
public class TeamPlayerController {
    private final TeamPlayerService teamPlayerService;

    @GetMapping("/team/{teamId}")
    public Page<PlayerDTO> getTeamPlayers(
            @PathVariable String teamId,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size,
            @RequestParam(defaultValue = "name,asc") String[] sort) {
        Sort sorting = Sort.by(java.util.Arrays.stream(sort)
                .map(value -> {
                    String[] parts = value.split(",", 2);
                    return new Sort.Order(
                            parts.length > 1 && "desc".equalsIgnoreCase(parts[1])
                                    ? Sort.Direction.DESC
                                    : Sort.Direction.ASC,
                            parts[0]);
                })
                .toList());
        return teamPlayerService.getPlayersOfTeam(teamId, PageRequest.of(page, size, sorting));
    }

    @GetMapping("/{playerId}/summary")
    public PlayerDTO getPlayerSummary(@PathVariable String playerId) {
        return teamPlayerService.getPlayer(playerId);
    }

    @PatchMapping("/{playerId}/contracts/{contractId}/renew")
    public Contract renewContract(
            @PathVariable String playerId,
            @PathVariable String contractId,
            @Valid @RequestBody ContractRenewalRequest request) {
        return teamPlayerService.renewContract(playerId, contractId, request);
    }
}
