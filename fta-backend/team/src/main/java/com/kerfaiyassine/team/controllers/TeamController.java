package com.kerfaiyassine.team.controllers;

import com.kerfaiyassine.team.dto.*;
import com.kerfaiyassine.team.enums.TeamStatus;
import com.kerfaiyassine.team.services.TeamDetailsService;
import com.kerfaiyassine.team.services.TeamManagerInfoService;
import com.kerfaiyassine.team.services.TeamRosterService;
import com.kerfaiyassine.team.services.TeamService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.math.BigDecimal;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/team")
@RequiredArgsConstructor
@CrossOrigin
@Validated
public class TeamController {
    private final TeamService teamService;
    private final TeamManagerInfoService teamManagerInfoService;
    private final TeamRosterService teamRosterService;
    private final TeamDetailsService teamDetailsService;

    // use response entity and exception handling to return proper status codes and messages
    // use meaningful name
    // this is for the admin to manage the teams, so it should be protected by authentication and authorization

    @GetMapping
    public Page<TeamDTO> getAll(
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
        return teamService.getAll(page, size, sorting);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TeamDTO create(@Valid @RequestBody TeamCreationDTO request) {
        return teamService.create(request);
    }

    @GetMapping("/{id}")
    public TeamDTO get(@PathVariable String id) {
        return teamService.get(id);
    }

    @PutMapping("/{id}")
    public TeamDTO update(@PathVariable String id, @Valid @RequestBody TeamCreationDTO request) {
        return teamService.update(id, request);
    }

    @GetMapping("/search")
    public Page<TeamDTO> search(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) @Min(1890) Integer year,
            @RequestParam(required = false) TeamStatus status,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return teamService.search(
                city, year, status, PageRequest.of(page, size, Sort.by("name").ascending()));
    }

    @GetMapping("/ranking")
    public Page<TeamRanking> ranking(
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return teamService.ranking(page, size);
    }

    @PatchMapping("/{id}/status")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changeStatus(@PathVariable String id, @RequestParam TeamStatus status) {
        teamService.changeStatus(id, status);
    }

    @PatchMapping("/{id}/budget")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void updateBudget(@PathVariable String id, @RequestParam BigDecimal budget) {
        teamService.updateBudget(id, budget);
    }

    @PatchMapping("/{id}/budget/debit")
    public BigDecimal debitBudget(@PathVariable String id, @RequestParam BigDecimal amount) {
        return teamService.debitBudget(id, amount);
    }

    @PutMapping("/{id}/careers/{careerId}/managers/{managerId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void addManagerCareer(
            @PathVariable String id, @PathVariable String careerId, @PathVariable String managerId) {
        teamService.addManagerCareer(id, managerId, careerId);
    }

    @DeleteMapping("/{id}/managers/{managerId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeManager(@PathVariable String id, @PathVariable String managerId) {
        teamService.removeManager(id, managerId);
    }

    @GetMapping("/{id}/managers")
    public TeamManagerInfoResponse managers(@PathVariable String id) {
        return teamManagerInfoService.getManagers(id);
    }

    @GetMapping("/{id}/roster")
    public TeamRosterResponse roster(@PathVariable String id) {
        return teamRosterService.getRoster(id);
    }

    @GetMapping("/{id}/statistics")
    public TeamStatistics statistics(@PathVariable String id) {
        return teamService.statistics(id);
    }

    @GetMapping("/{id}/details")
    public TeamDetailsResponse details(@PathVariable String id) {
        return teamDetailsService.getDetails(id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        teamService.delete(id);
    }
}
