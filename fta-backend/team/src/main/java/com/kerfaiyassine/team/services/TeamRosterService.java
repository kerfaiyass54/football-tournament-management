package com.kerfaiyassine.team.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kerfaiyassine.team.dto.TeamDTO;
import com.kerfaiyassine.team.dto.TeamRosterResponse;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.Document;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
@RequiredArgsConstructor
@Slf4j
public class TeamRosterService {
    private final TeamService teamService;
    private final RestClient.Builder restClientBuilder;
    private final MongoTemplate mongoTemplate;
    private final ObjectMapper objectMapper;

    @Value("${services.player.url:http://localhost:8051}")
    private String playerServiceUrl;

    public TeamRosterResponse getRoster(String teamId) {
        TeamDTO team = teamService.get(teamId);
        List<String> unavailable = new ArrayList<>();
        List<JsonNode> players = fetchPlayers(teamId, unavailable);

        if (players.isEmpty()) {
            List<Document> snapshots = mongoTemplate.find(
                    Query.query(Criteria.where("teamId").is(teamId))
                            .with(org.springframework.data.domain.Sort.by("name")
                                    .ascending()),
                    Document.class,
                    "team_player_snapshots");
            players = snapshots.stream()
                    .map(document -> objectMapper.<JsonNode>valueToTree(document))
                    .toList();
        }

        Map<String, List<JsonNode>> injuriesByPlayer = new LinkedHashMap<>();
        int injuredPlayers = 0;
        for (JsonNode player : players) {
            String playerId = player.path("id").asText(player.path("playerId").asText());
            if (playerId.isBlank()) continue;
            List<Document> injuries = mongoTemplate.find(
                    Query.query(Criteria.where("playerId").is(playerId)), Document.class, "team_player_injuries");
            List<JsonNode> injuryNodes = injuries.stream()
                    .map(document -> objectMapper.<JsonNode>valueToTree(document))
                    .toList();
            injuriesByPlayer.put(playerId, injuryNodes);
            if (!injuryNodes.isEmpty()) injuredPlayers++;
        }

        return new TeamRosterResponse(
                team,
                List.copyOf(players),
                injuriesByPlayer,
                players.size(),
                injuredPlayers,
                Math.max(0, players.size() - injuredPlayers),
                List.copyOf(unavailable));
    }

    private List<JsonNode> fetchPlayers(String teamId, List<String> unavailable) {
        try {
            JsonNode response = restClientBuilder
                    .baseUrl(playerServiceUrl)
                    .build()
                    .get()
                    .uri("/player/team/{teamId}?page=0&size=100&sort=name,asc", teamId)
                    .retrieve()
                    .body(JsonNode.class);
            JsonNode content = response == null ? null : response.path("content");
            if (content == null || !content.isArray()) {
                unavailable.add("player-service");
                return List.of();
            }
            List<JsonNode> players = new ArrayList<>();
            content.forEach(players::add);
            return List.copyOf(players);
        } catch (Exception exception) {
            log.warn("Player service unavailable for team {}: {}", teamId, exception.getMessage());
            unavailable.add("player-service");
            return List.of();
        }
    }
}
