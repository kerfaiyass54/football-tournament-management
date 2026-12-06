package com.kerfaiyassine.player.controllers;

import com.kerfaiyassine.player.dtos.ContractSigningRequest;
import com.kerfaiyassine.player.entities.Contract;
import com.kerfaiyassine.player.services.ContractSigningService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/contracts")
@RequiredArgsConstructor
@CrossOrigin
@Validated
public class ContractSigningController {
    private final ContractSigningService contractService;

    // use response entity and exception handling to return proper status codes and messages
    // use meaningful name
    // creating is for the team to create a contract for a player, signing is for the player to sign the contract, and
    // getting is for both the team and the player to get the contract details
    // the status of contract is managed automatically according to any process, and the team can only create a contract
    // for a player if the player is not already under contract with another team
    // singing is for the team to sign the contract, and the player can only sign the contract if the contract is in the
    // CREATED status and the player is not already under contract with another team
    // by player is for players, the other is for teams
    @PostMapping("/players/{playerId}")
    @ResponseStatus(HttpStatus.CREATED)
    public Contract create(@PathVariable String playerId, @Valid @RequestBody ContractSigningRequest request) {
        return contractService.createForPlayer(playerId, request);
    }

    @PatchMapping("/{contractId}/players/{playerId}/sign")
    public Contract sign(@PathVariable String playerId, @PathVariable String contractId) {
        return contractService.sign(playerId, contractId);
    }

    @GetMapping("/{contractId}/players/{playerId}")
    public Contract getById(@PathVariable String playerId, @PathVariable String contractId) {
        return contractService.getById(playerId, contractId);
    }

    @GetMapping("/players/{playerId}")
    public List<Contract> getByPlayer(@PathVariable String playerId) {
        return contractService.findByPlayer(playerId);
    }
}
