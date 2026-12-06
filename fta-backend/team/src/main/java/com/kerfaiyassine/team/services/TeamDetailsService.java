package com.kerfaiyassine.team.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.kerfaiyassine.team.config.MatchResultConsumer;
import com.kerfaiyassine.team.dto.*;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
@RequiredArgsConstructor
@Slf4j
public class TeamDetailsService {
    private final TeamService teamService;
    private final RestClient.Builder restClientBuilder;
    private final MongoTemplate mongoTemplate;
    private final ObjectMapper objectMapper;

    @Value("\u0024{services.match.url:http://localhost:8057}")
    private String matchServiceUrl;

    @Value("\u0024{services.tournament.url:http://localhost:8056}")
    private String tournamentServiceUrl;

    @Value("\u0024{services.team-statistics.url:http://localhost:8032}")
    private String teamStatisticsUrl;

    @Value("\u0024{services.player.url:http://localhost:8051}")
    private String playerServiceUrl;

    @Value("\u0024{services.manager.url:http://localhost:8052}")
    private String managerServiceUrl;

    @Value("\u0024{services.stadium.url:http://localhost:8059}")
    private String stadiumServiceUrl;

    @Value("\u0024{services.team.url:http://localhost:8054}")
    private String teamServiceUrl;

    @Value("\u0024{services.organizer.url:http://localhost:8084}")
    private String organizerServiceUrl;

    public TeamDetailsResponse getDetails(String teamId) {
        TeamDTO team = teamService.get(teamId);
        TeamStatistics statistics = teamService.statistics(teamId);
        List<String> unavailable = new ArrayList<>();
        TeamDetailsTeamDTO displayTeam = toDisplayTeam(team, unavailable);
        List<JsonNode> results = fetchArray(matchServiceUrl, "/results/team/" + teamId, "match-results", unavailable);
        if (results.isEmpty()) {
            Query query = Query.query(new Criteria()
                    .orOperator(
                            Criteria.where("homeTeamId").is(teamId),
                            Criteria.where("awayTeamId").is(teamId)));
            List<MatchResultConsumer.TeamMatchResult> cached =
                    mongoTemplate.find(query, MatchResultConsumer.TeamMatchResult.class, "team_match_results");
            results = cached.stream()
                    .map(value -> objectMapper.<JsonNode>valueToTree(value))
                    .toList();
            if (!results.isEmpty()) unavailable.remove("match-results");
        }
        results = results.stream().map(this::enrichMatchResult).toList();
        List<JsonNode> tournaments =
                fetchArray(tournamentServiceUrl, "/tournaments", "tournaments", unavailable).stream()
                        .filter(value -> containsTeam(value, teamId))
                        .map(this::enrichTournament)
                        .toList();
        List<PlayerPerformanceDetails> performances = new ArrayList<>();
        if (team.getPlayerIds() != null)
            for (String playerId : team.getPlayerIds()) {
                List<JsonNode> values = fetchArray(
                        matchServiceUrl, "/participations/player/" + playerId, "player-performances", unavailable);
                String playerName =
                        lookupName(playerServiceUrl, "/player/{id}", playerId, "Unknown player", unavailable);
                performances.add(new PlayerPerformanceDetails(
                        playerName,
                        values.stream().map(this::enrichParticipation).toList()));
            }
        JsonNode performanceStats =
                fetchObject(teamStatisticsUrl, "/teams/" + teamId + "/statistics", "team-statistics", unavailable);
        TeamDetailsStatisticsDTO displayStatistics = new TeamDetailsStatisticsDTO(
                statistics.players(),
                statistics.managers(),
                statistics.contracts(),
                statistics.transfers(),
                statistics.careers(),
                displayTeam.stadiumName(),
                statistics.ranking(),
                statistics.budget());
        return new TeamDetailsResponse(
                displayTeam,
                displayStatistics,
                List.copyOf(results),
                List.copyOf(tournaments),
                List.copyOf(performances),
                performanceStats,
                List.copyOf(unavailable));
    }

    private TeamDetailsTeamDTO toDisplayTeam(TeamDTO team, List<String> unavailable) {
        List<String> players = team.getPlayerIds() == null
                ? List.of()
                : team.getPlayerIds().stream()
                        .map(id -> lookupName(playerServiceUrl, "/player/{id}", id, "Unknown player", unavailable))
                        .toList();
        List<String> managers = team.getManagerIds() == null
                ? List.of()
                : team.getManagerIds().stream()
                        .map(id -> lookupName(managerServiceUrl, "/manager/{id}", id, "Unknown manager", unavailable))
                        .toList();
        String stadium = team.getStadiumId() == null
                ? null
                : lookupName(stadiumServiceUrl, "/stadiums/{id}", team.getStadiumId(), "Unknown stadium", unavailable);
        return new TeamDetailsTeamDTO(
                team.getId(),
                team.getName(),
                team.getCity(),
                team.getRanking(),
                team.getCreationDate(),
                team.getColor1(),
                team.getColor2(),
                team.getStatus(),
                team.getEstablishYear(),
                team.getBudget(),
                stadium,
                players,
                managers);
    }

    private JsonNode enrichMatchResult(JsonNode value) {
        if (!(value instanceof ObjectNode node)) return value;
        replaceReference(node, "homeTeamId", "homeTeamName", teamServiceUrl, "/team/{id}");
        replaceReference(node, "awayTeamId", "awayTeamName", teamServiceUrl, "/team/{id}");
        replaceReference(node, "winnerTeamId", "winnerTeamName", teamServiceUrl, "/team/{id}");
        replaceReference(node, "tournamentId", "tournamentName", tournamentServiceUrl, "/tournaments/{id}");
        replaceMatchReference(node);
        return node;
    }

    private JsonNode enrichTournament(JsonNode value) {
        if (!(value instanceof ObjectNode node)) return value;
        JsonNode ids = node.path("teamIds");
        List<String> names = new ArrayList<>();
        if (ids.isArray())
            ids.forEach(id -> names.add(
                    lookupName(teamServiceUrl, "/team/{id}", id.asText(), "Unknown team", new ArrayList<>())));
        node.remove("teamIds");
        node.set("teamNames", objectMapper.valueToTree(names));
        JsonNode organizerId = node.get("organizerId");
        if (organizerId != null && !organizerId.isNull()) {
            node.put(
                    "organizerName",
                    lookupName(
                            organizerServiceUrl,
                            "/organizer/{id}",
                            organizerId.asText(),
                            "Unknown organizer",
                            new ArrayList<>()));
        }
        node.remove("organizerId");
        JsonNode groupIds = node.get("groupIds");
        if (groupIds != null && groupIds.isArray()) node.put("groupCount", groupIds.size());
        node.remove("groupIds");
        return node;
    }

    private JsonNode enrichParticipation(JsonNode value) {
        if (!(value instanceof ObjectNode node)) return value;
        replaceReference(node, "playerId", "playerName", playerServiceUrl, "/player/{id}");
        replaceMatchReference(node);
        return node;
    }

    private void replaceMatchReference(ObjectNode node) {
        JsonNode matchId = node.get("matchId");
        if (matchId == null || matchId.isNull() || matchId.asText().isBlank()) return;
        try {
            JsonNode match = restClientBuilder
                    .baseUrl(matchServiceUrl)
                    .build()
                    .get()
                    .uri("/matches/{id}", matchId.asText())
                    .retrieve()
                    .body(JsonNode.class);
            String date = match == null ? null : match.path("date").asText(null);
            String time = match == null ? null : match.path("time").asText(null);
            node.remove("matchId");
            String label = date == null ? "Match details unavailable" : date + (time == null ? "" : " at " + time);
            node.put("match", label);
        } catch (Exception exception) {
            node.remove("matchId");
            node.put("match", "Match details unavailable");
            log.warn("Unable to resolve match display information: {}", exception.getMessage());
        }
    }

    private void replaceReference(ObjectNode node, String idField, String nameField, String baseUrl, String path) {
        JsonNode id = node.get(idField);
        if (id == null || id.isNull() || id.asText().isBlank()) return;
        node.remove(idField);
        node.put(nameField, lookupName(baseUrl, path, id.asText(), "Unknown", new ArrayList<>()));
    }

    private String lookupName(String baseUrl, String path, String id, String fallback, List<String> unavailable) {
        if (id == null || id.isBlank()) return fallback;
        try {
            JsonNode response = restClientBuilder
                    .baseUrl(baseUrl)
                    .build()
                    .get()
                    .uri(path, id)
                    .retrieve()
                    .body(JsonNode.class);
            String name = response == null ? null : response.path("name").asText(null);
            return name == null || name.isBlank() ? fallback : name;
        } catch (Exception exception) {
            log.warn("Unable to resolve display name for {}: {}", fallback, exception.getMessage());
            unavailable.add(fallback.toLowerCase().replace(' ', '-') + "-names");
            return fallback;
        }
    }

    private List<JsonNode> fetchArray(String baseUrl, String path, String source, List<String> unavailable) {
        try {
            JsonNode body = restClientBuilder
                    .baseUrl(baseUrl)
                    .build()
                    .get()
                    .uri(path)
                    .retrieve()
                    .body(JsonNode.class);
            if (body == null || !body.isArray()) {
                unavailable.add(source);
                return List.of();
            }
            List<JsonNode> values = new ArrayList<>();
            body.forEach(values::add);
            return List.copyOf(values);
        } catch (Exception exception) {
            log.warn("Unable to retrieve {} from {}: {}", source, baseUrl, exception.getMessage());
            unavailable.add(source);
            return List.of();
        }
    }

    private JsonNode fetchObject(String baseUrl, String path, String source, List<String> unavailable) {
        try {
            JsonNode body = restClientBuilder
                    .baseUrl(baseUrl)
                    .build()
                    .get()
                    .uri(path)
                    .retrieve()
                    .body(JsonNode.class);
            if (body == null) unavailable.add(source);
            return body;
        } catch (Exception exception) {
            log.warn("Unable to retrieve {} from {}: {}", source, baseUrl, exception.getMessage());
            unavailable.add(source);
            return null;
        }
    }

    private boolean containsTeam(JsonNode tournament, String teamId) {
        JsonNode ids = tournament.path("teamIds");
        if (!ids.isArray()) return false;
        for (JsonNode id : ids) if (teamId.equals(id.asText())) return true;
        return false;
    }
}
