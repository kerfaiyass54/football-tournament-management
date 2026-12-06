package com.kerfaiyassine.tournament.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.tournament.dtos.TournamentRequest;
import com.kerfaiyassine.tournament.entities.*;
import com.kerfaiyassine.tournament.repositories.GroupIncludeRepository;
import com.kerfaiyassine.tournament.repositories.GroupRepository;
import com.kerfaiyassine.tournament.repositories.TournamentRepository;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class TournamentService {
    private final TournamentRepository repository;
    private final GroupRepository groupRepository;
    private final GroupIncludeRepository groupIncludeRepository;
    private final RestClient.Builder restClientBuilder;

    @Value("${services.team.url:http://localhost:8054}")
    private String teamServiceUrl;

    public Tournament create(TournamentRequest r) {
        if (r.dateEnd().isBefore(r.dateStart()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "End date must not precede start date");
        Tournament t = Tournament.builder()
                .name(r.name())
                .type(r.type())
                .format(r.format())
                .nbrTeams(r.nbrTeams())
                .dateStart(r.dateStart())
                .dateEnd(r.dateEnd())
                .regulations(r.regulations())
                .organizerId(r.organizerId())
                .build();
        return repository.save(t);
    }

    public Tournament update(String id, TournamentRequest r) {
        Tournament t = get(id);
        if (t.getStatus() != TournamentStatus.DRAFT && t.getStatus() != TournamentStatus.REGISTRATION)
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Only draft or registration tournaments can be edited");
        if (r.dateEnd().isBefore(r.dateStart()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "End date must not precede start date");
        if (r.nbrTeams() < t.getTeamIds().size())
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Team capacity cannot be lower than the number of registered teams");
        t.setName(r.name());
        t.setType(r.type());
        t.setFormat(r.format());
        t.setNbrTeams(r.nbrTeams());
        t.setDateStart(r.dateStart());
        t.setDateEnd(r.dateEnd());
        t.setRegulations(r.regulations());
        t.setOrganizerId(r.organizerId());
        return repository.save(t);
    }

    public Tournament cancel(String id) {
        Tournament t = get(id);
        if (t.getStatus() == TournamentStatus.COMPLETED)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Completed tournaments cannot be cancelled");
        t.setStatus(TournamentStatus.CANCELLED);
        return repository.save(t);
    }

    public Tournament get(String id) {
        return repository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tournament not found"));
    }

    public List<Tournament> all() {
        return repository.findAll();
    }

    public Tournament assignTeam(String id, String teamId) {
        Tournament t = get(id);
        if (t.getStatus() != TournamentStatus.DRAFT && t.getStatus() != TournamentStatus.REGISTRATION)
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Teams can only be assigned before tournament starts");
        if (t.getTeamIds().contains(teamId)) return t;
        if (t.getTeamIds().size() >= t.getNbrTeams())
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Tournament is full");
        try {
            restClientBuilder
                    .baseUrl(teamServiceUrl)
                    .build()
                    .get()
                    .uri("/team/{id}", teamId)
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown team: " + teamId);
        }
        t.getTeamIds().add(teamId);
        return repository.save(t);
    }

    public JsonNode searchTeams(String city, Integer year, String status, int page, int size) {
        return restClientBuilder
                .baseUrl(teamServiceUrl)
                .build()
                .get()
                .uri(uri -> {
                    var b = uri.path("/team/search").queryParam("page", page).queryParam("size", size);
                    if (city != null && !city.isBlank()) b.queryParam("city", city);
                    if (year != null) b.queryParam("year", year);
                    if (status != null && !status.isBlank()) b.queryParam("status", status);
                    return b.build();
                })
                .retrieve()
                .body(JsonNode.class);
    }

    public Tournament saveGroups(String id, List<List<String>> groups) {
        Tournament t = get(id);
        if (t.getStatus() != TournamentStatus.DRAFT && t.getStatus() != TournamentStatus.REGISTRATION)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Groups cannot change after tournament starts");
        if (t.getGroupIds() != null && !t.getGroupIds().isEmpty())
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Groups have already been generated");
        Set<String> assigned = new HashSet<>();
        groups.forEach(g -> g.forEach(team -> {
            if (!t.getTeamIds().contains(team))
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Team is not registered: " + team);
            if (!assigned.add(team))
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Team appears in more than one group: " + team);
        }));
        if (!assigned.equals(new HashSet<>(t.getTeamIds())))
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Every registered team must belong to exactly one group");
        List<String> ids = new ArrayList<>();
        for (List<String> teamGroup : groups) {
            com.kerfaiyassine.tournament.entities.Group group =
                    groupRepository.save(com.kerfaiyassine.tournament.entities.Group.builder()
                            .nbrTeams(teamGroup.size())
                            .groupIncludeIds(new ArrayList<>())
                            .build());
            List<String> inclusionIds = new ArrayList<>();
            int rank = 1;
            for (String team : teamGroup) {
                GroupInclude inclusion = groupIncludeRepository.save(GroupInclude.builder()
                        .groupId(group.getId())
                        .teamId(team)
                        .points(0)
                        .ranking(rank++)
                        .build());
                inclusionIds.add(inclusion.getId());
            }
            group.setGroupIncludeIds(inclusionIds);
            groupRepository.save(group);
            ids.add(group.getId());
        }
        t.setGroupIds(ids);
        return repository.save(t);
    }

    public List<GroupInclude> standings(String id) {
        Tournament t = get(id);
        return t.getGroupIds() == null || t.getGroupIds().isEmpty()
                ? List.of()
                : groupIncludeRepository.findByGroupIdIn(t.getGroupIds());
    }

    public Tournament publish(String id) {
        Tournament t = get(id);
        if (t.getTeamIds().size() != t.getNbrTeams())
            throw new ResponseStatusException(HttpStatus.CONFLICT, "All tournament places must be filled");
        t.setStatus(TournamentStatus.REGISTRATION);
        return repository.save(t);
    }
}
