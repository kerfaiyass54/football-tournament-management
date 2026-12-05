package com.kerfaiyassine.player.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.player.dtos.PlayerDTO;
import com.kerfaiyassine.player.dtos.PlayerDetailsResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class PlayerDetailsQueryService {
    private final PlayerService playerService;
    private final RestClient.Builder restClientBuilder;

    @Value("${services.team.base-url:http://localhost:8054}")
    private String teamBaseUrl;

    public PlayerDetailsResponse getDetails(String playerId) {
        PlayerDTO player = playerService.getPlayerById(playerId);
        String teamName = "Free agent";
        if (player.getTeamId() != null && !player.getTeamId().isBlank()) {
            try {
                JsonNode team = restClientBuilder.build().get()
                        .uri(teamBaseUrl + "/team/{id}", player.getTeamId())
                        .retrieve().body(JsonNode.class);
                teamName = team == null || team.path("name").asText().isBlank()
                        ? "Team unavailable" : team.path("name").asText();
            } catch (Exception exception) {
                teamName = "Team unavailable";
            }
        }
        return new PlayerDetailsResponse(
                player.getId(), player.getName(), player.getNumber(), player.getAge(),
                player.getNationality(), player.getPosition(), player.getAbility(),
                player.getSituation(), player.getMarketValue(), player.getHeight(),
                player.getWeight(), player.getStatus(), teamName
        );
    }
}
