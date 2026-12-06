package com.kerfaiyassine.team.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.kerfaiyassine.team.dto.TeamTransferCreateRequest;
import com.kerfaiyassine.team.dto.TeamTransferDecisionRequest;
import com.kerfaiyassine.team.entities.Team;
import com.kerfaiyassine.team.repositories.TeamRepository;
import java.util.ArrayList;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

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
        JsonNode response = restClientBuilder
                .baseUrl(playerServiceUrl)
                .build()
                .get()
                .uri("/transfers/teams/{teamId}?page={page}&size={size}&sort=transferDate,desc", teamId, page, size)
                .retrieve()
                .body(JsonNode.class);
        if (response == null || !response.path("content").isArray()) return objectMapper.createObjectNode();
        ObjectNode enriched = response.deepCopy();
        ArrayNode content = (ArrayNode) enriched.path("content");
        for (int index = 0; index < content.size(); index++) {
            JsonNode transfer = content.get(index);
            String playerId = transfer.path("playerId").asText();
            try {
                JsonNode player = restClientBuilder
                        .baseUrl(playerServiceUrl)
                        .build()
                        .get()
                        .uri("/player/{playerId}", playerId)
                        .retrieve()
                        .body(JsonNode.class);
                if (player != null && transfer instanceof ObjectNode item) {
                    item.put("playerName", player.path("name").asText("Unknown player"));
                    item.put("playerNationality", player.path("nationality").asText(""));
                    item.put("playerPosition", player.path("position").asText(""));
                }
            } catch (Exception exception) {
                log.warn(
                        "Could not enrich transfer {} with player {}: {}",
                        transfer.path("id").asText(),
                        playerId,
                        exception.getMessage());
                if (transfer instanceof ObjectNode item) item.put("playerName", "Unknown player");
            }
        }
        return enriched;
    }

    public JsonNode searchPlayers(String teamId, String name, int page, int size) {
        requireTeam(teamId);
        try {
            JsonNode response = restClientBuilder
                    .baseUrl(playerServiceUrl)
                    .build()
                    .get()
                    .uri(
                            "/transfers/players/search?name={name}&excludeTeamId={teamId}&page={page}&size={size}",
                            name == null ? "" : name,
                            teamId,
                            page,
                            size)
                    .retrieve()
                    .body(JsonNode.class);
            return response == null ? objectMapper.createObjectNode() : response;
        } catch (Exception exception) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Player search is unavailable", exception);
        }
    }

    public JsonNode create(String teamId, TeamTransferCreateRequest request) {
        if (!teamId.equals(request.teamId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Transfer teamId must match the route teamId");
        }
        Team team = requireTeam(teamId);
        JsonNode created = restClientBuilder
                .baseUrl(playerServiceUrl)
                .build()
                .post()
                .uri("/transfers")
                .body(objectMapper.valueToTree(request))
                .retrieve()
                .body(JsonNode.class);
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
            JsonNode transfer = restClientBuilder
                    .baseUrl(playerServiceUrl)
                    .build()
                    .get()
                    .uri("/transfers/{transferId}", transferId)
                    .retrieve()
                    .body(JsonNode.class);
            if (transfer == null || !teamId.equals(transfer.path("teamId").asText())) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Transfer not found for team");
            }
            String playerId = transfer.path("playerId").asText(null);
            JsonNode previousPlayer = playerId == null
                    ? null
                    : restClientBuilder
                            .baseUrl(playerServiceUrl)
                            .build()
                            .get()
                            .uri("/player/{playerId}", playerId)
                            .retrieve()
                            .body(JsonNode.class);
            JsonNode result = restClientBuilder
                    .baseUrl(playerServiceUrl)
                    .build()
                    .patch()
                    .uri("/transfers/{transferId}/team-decision", transferId)
                    .body(objectMapper.createObjectNode().put("teamId", teamId).put("action", action))
                    .retrieve()
                    .body(JsonNode.class);
            if ("PAY".equals(action)
                    && result != null
                    && "COMPLETED".equals(result.path("status").asText())) {
                synchronizePlayerMembership(
                        playerId,
                        previousPlayer == null
                                ? null
                                : previousPlayer.path("teamId").asText(null),
                        teamId);
            }
            return result;
        } catch (ResponseStatusException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY, "Transfer decision could not be completed", exception);
        }
    }

    private void synchronizePlayerMembership(String playerId, String previousTeamId, String newTeamId) {
        if (playerId == null || playerId.isBlank()) return;
        if (previousTeamId != null && !previousTeamId.isBlank() && !previousTeamId.equals(newTeamId)) {
            teamRepository.findById(previousTeamId).ifPresent(previousTeam -> {
                if (previousTeam.getPlayerIds() != null
                        && previousTeam.getPlayerIds().remove(playerId)) {
                    teamRepository.save(previousTeam);
                }
            });
        }
        Team newTeam = requireTeam(newTeamId);
        if (newTeam.getPlayerIds() == null) newTeam.setPlayerIds(new ArrayList<>());
        if (!newTeam.getPlayerIds().contains(playerId)) {
            newTeam.getPlayerIds().add(playerId);
            teamRepository.save(newTeam);
        }
    }

    private Team requireTeam(String teamId) {
        return teamRepository
                .findById(teamId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Team not found"));
    }
}
