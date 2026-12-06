package com.kerfaiyassine.player.controllers;

import com.kerfaiyassine.player.dtos.TeamTransferDecisionRequest;
import com.kerfaiyassine.player.dtos.TransfertCreateRequest;
import com.kerfaiyassine.player.dtos.PlayerTransferDecisionRequest;
import com.kerfaiyassine.player.dtos.PlayerTransferResponse;
import java.util.List;
import com.kerfaiyassine.player.entities.Player;
import com.kerfaiyassine.player.entities.Transfert;
import com.kerfaiyassine.player.enums.TeamTransferDecision;
import com.kerfaiyassine.player.services.TransfertService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/transfers")
@RequiredArgsConstructor
@CrossOrigin
@Validated
public class TransfertController {
    private final TransfertService transfertService;

    @GetMapping("/players/{playerId}")
    public List<PlayerTransferResponse> forPlayer(@PathVariable String playerId) {
        return transfertService.findPlayerOfferDetails(playerId);
    }

    @PatchMapping("/{transferId}/player-decision")
    public Transfert decideByPlayer(
            @PathVariable String transferId, @Valid @RequestBody PlayerTransferDecisionRequest request) {
        return transfertService.decideByPlayer(transferId, request.playerId(), request.accepted());
    }

    @PatchMapping("/{transferId}/player-cancel")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cancelByPlayer(@PathVariable String transferId, @RequestParam String playerId) {
        transfertService.cancel(playerId, transferId);
    }

    @GetMapping("/teams/{teamId}")
    public Page<Transfert> forTeam(
            @PathVariable String teamId,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "transferDate"));
        return transfertService.findForTeam(teamId, pageable);
    }

    @GetMapping("/players/search")
    public Page<Player> searchPlayers(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String excludeTeamId,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return transfertService.searchPlayers(
                name,
                null,
                null,
                null,
                null,
                excludeTeamId,
                PageRequest.of(page, size, Sort.by("name").ascending()));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Transfert create(@Valid @RequestBody TransfertCreateRequest request) {
        return transfertService.create(request);
    }

    @GetMapping("/{transferId}")
    public Transfert get(@PathVariable String transferId) {
        return transfertService.findById(transferId);
    }

    @PatchMapping("/{transferId}/team-decision")
    public Transfert decideByTeam(
            @PathVariable String transferId, @Valid @RequestBody TeamTransferDecisionRequest request) {
        TeamTransferDecision action = request.action();
        return transfertService.decideByTeam(transferId, request.teamId(), action);
    }
}
