package com.kerfaiyassine.team.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kerfaiyassine.team.config.MatchResultConsumer;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import com.kerfaiyassine.team.dto.TeamDetailsResponse;
import com.kerfaiyassine.team.dto.TeamDTO;
import com.kerfaiyassine.team.dto.TeamStatistics;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class TeamDetailsService {
    private final TeamService teamService;
    private final RestClient.Builder restClientBuilder;
    private final MongoTemplate mongoTemplate;
    private final ObjectMapper objectMapper;

    @Value("${services.match.url:http://localhost:8057}")
    private String matchServiceUrl;

    @Value("${services.tournament.url:http://localhost:8056}")
    private String tournamentServiceUrl;

    @Value("${services.team-statistics.url:http://localhost:8113}")
    private String teamStatisticsUrl;

    public TeamDetailsResponse getDetails(String teamId) {
        TeamDTO team = teamService.get(teamId);
        TeamStatistics clubStatistics = teamService.statistics(teamId);
        List<String> unavailable = new ArrayList<>();

        List<JsonNode> results = fetchArray(matchServiceUrl, "/results/team/" + teamId,
                "match-results", unavailable);
        if (results.isEmpty()) {
            Query cachedResultsQuery = Query.query(new Criteria().orOperator(
                    Criteria.where("homeTeamId").is(teamId),
                    Criteria.where("awayTeamId").is(teamId)));
            List<MatchResultConsumer.TeamMatchResult> cachedResults = mongoTemplate.find(
                    cachedResultsQuery, MatchResultConsumer.TeamMatchResult.class, "team_match_results");
            if (!cachedResults.isEmpty()) {
                results = cachedResults.stream().map(result -> objectMapper.<JsonNode>valueToTree(result)).toList();
                unavailable.remove("match-results");
            }
        }
        List<JsonNode> allTournaments = fetchArray(tournamentServiceUrl, "/tournaments",
                "tournaments", unavailable);
        List<JsonNode> tournaments = allTournaments.stream()
                .filter(tournament -> containsTeam(tournament, teamId))
                .toList();

        Map<String, List<JsonNode>> playerPerformances = new LinkedHashMap<>();
        if (team.getPlayerIds() != null) {
            for (String playerId : team.getPlayerIds()) {
                List<JsonNode> performances = fetchArray(matchServiceUrl,
                        "/participations/player/" + playerId,
                        "player-performance:" + playerId, unavailable);
                playerPerformances.put(playerId, performances);
            }
        }

        JsonNode performanceStatistics = fetchObject(teamStatisticsUrl,
                "/teams/" + teamId + "/statistics", "team-statistics", unavailable);

        return new TeamDetailsResponse(team, clubStatistics, results, tournaments,
                playerPerformances, performanceStatistics, List.copyOf(unavailable));
    }

    private List<JsonNode> fetchArray(String baseUrl, String path, String source,
                                      List<String> unavailable) {
        try {
            JsonNode body = restClientBuilder.baseUrl(baseUrl).build()
                    .get().uri(path).retrieve().body(JsonNode.class);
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

    private JsonNode fetchObject(String baseUrl, String path, String source,
                                 List<String> unavailable) {
        try {
            JsonNode body = restClientBuilder.baseUrl(baseUrl).build()
                    .get().uri(path).retrieve().body(JsonNode.class);
            if (body == null) {
                unavailable.add(source);
            }
            return body;
        } catch (Exception exception) {
            log.warn("Unable to retrieve {} from {}: {}", source, baseUrl, exception.getMessage());
            unavailable.add(source);
            return null;
        }
    }

    private boolean containsTeam(JsonNode tournament, String teamId) {
        JsonNode teamIds = tournament.path("teamIds");
        if (!teamIds.isArray()) return false;
        for (JsonNode id : teamIds) {
            if (teamId.equals(id.asText())) return true;
        }
        return false;
    }
}
