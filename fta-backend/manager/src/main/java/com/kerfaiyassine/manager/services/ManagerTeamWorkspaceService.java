package com.kerfaiyassine.manager.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.manager.dtos.ManagerTeamWorkspaceResponse;
import com.kerfaiyassine.manager.entities.Manager;
import com.kerfaiyassine.manager.repositories.ManagerRepository;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class ManagerTeamWorkspaceService {
    private final ManagerRepository managers;
    private final RestClient.Builder clients;

    @Value("${services.team.url:http://localhost:8054}")
    private String teamUrl;

    public List<ManagerTeamWorkspaceResponse> teams(String managerId) {
        Manager manager = managers.findById(managerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Manager not found"));
        List<ManagerTeamWorkspaceResponse> result = new ArrayList<>();
        if (manager.getTeamIds() == null || manager.getTeamIds().isEmpty()) return List.of();
        for (String teamId : manager.getTeamIds()) {
            try {
                JsonNode roster = clients.build()
                        .get()
                        .uri(teamUrl + "/team/{id}/roster", teamId)
                        .retrieve()
                        .body(JsonNode.class);
                if (roster == null) continue;
                JsonNode team = roster.path("team");
                List<ManagerTeamWorkspaceResponse.PlayerSummary> players = new ArrayList<>();
                JsonNode playerRows = roster.path("players");
                if (playerRows.isArray())
                    for (JsonNode player : playerRows) {
                        players.add(new ManagerTeamWorkspaceResponse.PlayerSummary(
                                player.path("id").asText(),
                                player.path("name").asText(),
                                player.path("number").isNumber()
                                        ? player.path("number").asInt()
                                        : null,
                                player.path("position").asText(),
                                player.path("age").isNumber()
                                        ? player.path("age").asInt()
                                        : null,
                                player.path("nationality").asText(),
                                player.path("situation").asText(),
                                player.path("ability").isNumber()
                                        ? player.path("ability").asInt()
                                        : null));
                    }
                result.add(new ManagerTeamWorkspaceResponse(
                        teamId, team.path("name").asText(), team.path("city").asText(), List.copyOf(players)));
            } catch (Exception ignored) {
                result.add(new ManagerTeamWorkspaceResponse(teamId, "Team unavailable", "", List.of()));
            }
        }
        return List.copyOf(result);
    }
}
