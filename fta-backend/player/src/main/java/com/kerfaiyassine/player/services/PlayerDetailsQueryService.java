package com.kerfaiyassine.player.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.player.dtos.PlayerDTO;
import com.kerfaiyassine.player.dtos.PlayerDetailsResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
@RequiredArgsConstructor
public class PlayerDetailsQueryService {
    private final PlayerService playerService;
    private final RestClient.Builder clients;

    @Value("${services.team.url:http://localhost:8054}")
    private String teamBaseUrl;

    public PlayerDetailsResponse getDetails(String playerId) {
        PlayerDTO p = playerService.getPlayerById(playerId);
        String teamName = "Free agent";
        if (p.getTeamId() != null && !p.getTeamId().isBlank())
            try {
                JsonNode team = clients.build()
                        .get()
                        .uri(teamBaseUrl + "/team/{id}", p.getTeamId())
                        .retrieve()
                        .body(JsonNode.class);
                teamName = team == null || team.path("name").asText().isBlank()
                        ? "Team unavailable"
                        : team.path("name").asText();
            } catch (Exception ignored) {
                teamName = "Team unavailable";
            }
        return new PlayerDetailsResponse(
                p.getId(),
                p.getName(),
                p.getNumber(),
                p.getAge(),
                p.getNationality(),
                p.getPosition(),
                p.getAbility(),
                p.getSituation(),
                p.getMarketValue(),
                p.getHeight(),
                p.getWeight(),
                p.getStatus(),
                teamName);
    }
}
