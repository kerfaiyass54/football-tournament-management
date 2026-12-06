package com.kerfaiyassine.player.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.player.dtos.PlayerCareerResponse;
import com.kerfaiyassine.player.dtos.PlayerDTO;
import com.kerfaiyassine.player.dtos.PlayerStatisticsResponse;
import com.kerfaiyassine.player.dtos.PlayerTimelineEntry;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class PlayerTimelineQueryService {
    private final PlayerService players;
    private final PlayerStatisticsQueryService statistics;
    private final RestClient.Builder clients;

    @Value("${services.match.url:http://localhost:8057}")
    private String matchUrl;

    @Value("${services.team.url:http://localhost:8054}")
    private String teamUrl;

    @Value("${services.train.url:http://localhost:8040}")
    private String trainUrl;

    @Value("${services.tournament.url:http://localhost:8056}")
    private String tournamentUrl;

    @Value("${services.stadium.url:http://localhost:8059}")
    private String stadiumUrl;

    public List<PlayerTimelineEntry> calendar(String playerId) {
        PlayerDTO player = players.getPlayerById(playerId);
        if (player.getTeamId() == null || player.getTeamId().isBlank()) return List.of();
        List<PlayerTimelineEntry> entries = new ArrayList<>();
        JsonNode matches = get(matchUrl, "/matches/team/" + player.getTeamId());
        if (matches != null && matches.isArray())
            for (JsonNode match : matches) {
                String home =
                        name(teamUrl, "/team/{id}", match.path("homeTeamId").asText(), "Team unavailable");
                String away =
                        name(teamUrl, "/team/{id}", match.path("awayTeamId").asText(), "Team unavailable");
                String competition = name(
                        tournamentUrl,
                        "/tournaments/{id}",
                        match.path("tournamentId").asText(),
                        "Competition");
                String venue = name(
                        stadiumUrl, "/stadiums/{id}", match.path("stadiumId").asText(), "Venue not assigned");
                entries.add(new PlayerTimelineEntry(
                        match.path("id").asText(),
                        "MATCH",
                        match.path("date").asText(),
                        match.path("time").asText(),
                        home + " vs " + away,
                        competition + " · " + venue,
                        match.path("status").asText()));
            }
        JsonNode trainings = get(trainUrl, "/trainings/teams/" + player.getTeamId());
        if (trainings != null && trainings.isArray())
            for (JsonNode training : trainings) {
                String field = fieldCity(training.path("fieldId").asText());
                entries.add(new PlayerTimelineEntry(
                        training.path("id").asText(),
                        "TRAINING",
                        training.path("date").asText(),
                        training.path("time").asText(),
                        training.path("exerciseType").asText("Training session"),
                        field + " · " + training.path("duration").asText() + " min",
                        "SCHEDULED"));
            }
        entries.sort(Comparator.comparing(PlayerTimelineEntry::date, Comparator.nullsLast(String::compareTo))
                .thenComparing(PlayerTimelineEntry::time, Comparator.nullsLast(String::compareTo)));
        return List.copyOf(entries);
    }

    public PlayerCareerResponse career(String playerId) {
        PlayerDTO player = players.getPlayerById(playerId);
        String teamName = player.getTeamId() == null
                ? "Free agent"
                : name(teamUrl, "/team/{id}", player.getTeamId(), "Team unavailable");
        JsonNode participations = get(matchUrl, "/participations/player/" + playerId);
        List<PlayerCareerResponse.CareerMatch> history = new ArrayList<>();
        if (participations != null && participations.isArray())
            for (JsonNode participation : participations) {
                JsonNode match = get(
                        matchUrl, "/matches/" + participation.path("matchId").asText());
                if (match == null) continue;
                String opponentId = player.getTeamId() == null
                        ? ""
                        : player.getTeamId().equals(match.path("homeTeamId").asText())
                                ? match.path("awayTeamId").asText()
                                : match.path("homeTeamId").asText();
                history.add(new PlayerCareerResponse.CareerMatch(
                        participation.path("id").asText(),
                        match.path("date").asText(),
                        match.path("time").asText(),
                        name(teamUrl, "/team/{id}", opponentId, "Opponent unavailable"),
                        name(
                                tournamentUrl,
                                "/tournaments/{id}",
                                match.path("tournamentId").asText(),
                                "Competition"),
                        participation.path("minutesPlayed").asInt(),
                        participation.path("rating").asDouble(),
                        participation.path("goals").asInt(),
                        participation.path("assists").asInt()));
            }
        history.sort(Comparator.comparing(
                PlayerCareerResponse.CareerMatch::date, Comparator.nullsLast(Comparator.reverseOrder())));
        PlayerStatisticsResponse totals = statistics.statistics(playerId);
        return new PlayerCareerResponse(player.getName(), teamName, totals, List.copyOf(history));
    }

    private JsonNode get(String baseUrl, String path) {
        try {
            return clients.baseUrl(baseUrl).build().get().uri(path).retrieve().body(JsonNode.class);
        } catch (Exception exception) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "A required schedule or match service is unavailable", exception);
        }
    }

    private String fieldCity(String id) {
        if (id == null || id.isBlank()) return "Field not assigned";
        try {
            JsonNode field = clients.build()
                    .get()
                    .uri(trainUrl + "/fields/{id}", id)
                    .retrieve()
                    .body(JsonNode.class);
            String city = field == null ? "" : field.path("city").asText();
            return city.isBlank() ? "Field unavailable" : "Training field in " + city;
        } catch (Exception exception) {
            return "Field unavailable";
        }
    }

    private String name(String baseUrl, String path, String id, String fallback) {
        if (id == null || id.isBlank()) return fallback;
        try {
            JsonNode node =
                    clients.build().get().uri(baseUrl + path, id).retrieve().body(JsonNode.class);
            String value = node == null ? "" : node.path("name").asText();
            return value.isBlank() ? fallback : value;
        } catch (Exception exception) {
            return fallback;
        }
    }
}
