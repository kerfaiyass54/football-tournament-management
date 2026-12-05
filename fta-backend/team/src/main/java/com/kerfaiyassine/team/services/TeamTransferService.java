package com.kerfaiyassine.team.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kerfaiyassine.team.dto.TeamTransferCreateRequest;
import com.kerfaiyassine.team.dto.TeamTransferDecisionRequest;
import com.kerfaiyassine.team.entities.Team;
import com.kerfaiyassine.team.repositories.TeamRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;

@Service
@RequiredArgsConstructor
@Slf4j
public class TeamTransferService {
    private final TeamRepository teamRepository;
    private final RestClient.Builder restClientBuilder;
    private final ObjectMapper objectMapper;

    @Value("${services.player.base-url:http://localhost:8051}")
    private String playerServiceUrl;

    public JsonNode getTransfers(String teamId, int page, int size) {
        requireTeam(teamId);
        JsonNode response = restClientBuilder.baseUrl(playerServiceUrl).build()
                .get().uri("/transfers/teams/{teamId}?page={page}&size={size}&sort=transferDate,desc",
                        teamId, page, size)
                .retrieve().body(JsonNode.class);
        if (response == null || !response.path("content").isArray()) return objectMapper.createObjectNode();
        ObjectNode enriched = response.deepCopy();
        ArrayNode content = (ArrayNode) enriched.path("content");
        for (int index = 0; index < content.size(); index++) {
            JsonNode transfer = content.get(index);
            String playerId = transfer.path("playerId").asText();
            try {
                JsonNode player = restClientBuilder.baseUrl(playerServiceUrl).build()
                        .get().uri("/player/{playerId}", playerId).retrieve().body(JsonNode.class);
                if (player != null && transfer instanceof ObjectNode item) {
                    item.put("playerName", player.path("name").asText("Unknown player"));
                    item.put("playerNationality", player.path("nationality").asText(""));
                    item.put("playerPosition", player.path("position").asText(""));
                }
            } catch (Exception exception) {
                log.warn("Could not enrich transfer {} with player {}: {}", transfer.path("id").asText(), playerId, exception.getMessage());
                if (transfer instanceof ObjectNode item) item.put("playerName", "Unknown player");
            }
        }
        return enriched;
    }

    public JsonNode searchPlayers(String teamId, String name, int page, int size) {
        requireTeam(teamId);
        try {
            JsonNode response = restClientBuilder.baseUrl(playerServiceUrl).build()
                    .get().uri("/transfers/players/search?name={name}&page={page}&size={size}",
                            name == null ? "" : name, page, size)
                    .retrieve().body(JsonNode.class);
            if (response == null || !response.path("content").isArray()) return objectMapper.createObjectNode();
            ObjectNode filtered = response.deepCopy();
            ArrayNode candidates = objectMapper.createArrayNode();
            response.path("content").forEach(player -> {
                if (!teamId.equals(player.path("teamId").asText())) candidates.add(player);
            });
            filtered.set("content", candidates);
            filtered.put("totalElements", candidates.size());
            filtered.put("totalPages", candidates.isEmpty() ? 0 : 1);
            return filtered;
        } catch (Exception exception) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Player search is unavailable", exception);
        }
    }

    public JsonNode create(String teamId, TeamTransferCreateRequest request) {
        if (!teamId.equals(request.teamId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Transfer teamId must match the route teamId");
        }
        Team team = requireTeam(teamId);
        JsonNode created = restClientBuilder.baseUrl(playerServiceUrl).build()
                .post().uri("/transfers").body(objectMapper.valueToTree(request)).retrieve().body(JsonNode.class);
        if (created == null || !created.hasNonNull("id")) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Player service did not return a transfer");
        }
        if (team.getTransferIds() == null) team.setTransferIds(new ArrayList<>());
        String transferId = created.path("id").asText();
        if (!team.getTransferIds().contains(transferId)) {
            team.getTransferIds().add(transferId);
            teamRepository.save(team);
        }
        return created;
    }

    public JsonNode decide(String teamId, String transferId, TeamTransferDecisionRequest request) {
        requireTeam(teamId);
        String action = request.action().trim().toUpperCase();
        if (!"PAY".equals(action) && !"CLOSE".equals(action)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Action must be PAY or CLOSE");
        }
        try {
            return restClientBuilder.baseUrl(playerServiceUrl).build()
                    .patch().uri("/transfers/{transferId}/team-decision", transferId)
                    .body(objectMapper.createObjectNode().put("teamId", teamId).put("action", action))
                    .retrieve().body(JsonNode.class);
        } catch (Exception exception) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Transfer decision could not be completed", exception);
        }
    }

    private Team requireTeam(String teamId) {
        return teamRepository.findById(teamId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Team not found"));
    }
}
