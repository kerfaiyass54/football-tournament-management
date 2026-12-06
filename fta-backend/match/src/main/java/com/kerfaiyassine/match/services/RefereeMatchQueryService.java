package com.kerfaiyassine.match.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.match.dtos.RefereeMatchDetailsResponse;
import com.kerfaiyassine.match.dtos.RefereePlayerOption;
import com.kerfaiyassine.match.dtos.RefereeTournamentSummaryResponse;
import com.kerfaiyassine.match.entities.Match;
import com.kerfaiyassine.match.repositories.MatchRepository;
import com.kerfaiyassine.match.repositories.ResultRepository;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
@RequiredArgsConstructor
public class RefereeMatchQueryService {
    private final MatchRepository matches;
    private final ResultRepository results;
    private final RestClient.Builder clients;

    @Value("${services.team.url:http://localhost:8054}")
    private String teamUrl;

    @Value("${services.tournament.url:http://localhost:8056}")
    private String tournamentUrl;

    @Value("${services.stadium.url:http://localhost:8059}")
    private String stadiumUrl;

    public List<RefereeMatchDetailsResponse> byReferee(String refereeId) {
        return matches.findByRefereeIdOrderByDateAscTimeAsc(refereeId).stream()
                .map(match -> new RefereeMatchDetailsResponse(
                        match.getId(),
                        match.getDate(),
                        match.getTime(),
                        match.getHomeTeamId(),
                        name(teamUrl, "/team/{id}", match.getHomeTeamId(), "Team unavailable"),
                        roster(match.getHomeTeamId()),
                        match.getAwayTeamId(),
                        name(teamUrl, "/team/{id}", match.getAwayTeamId(), "Team unavailable"),
                        roster(match.getAwayTeamId()),
                        match.getTournamentId(),
                        name(tournamentUrl, "/tournaments/{id}", match.getTournamentId(), "Tournament unavailable"),
                        name(stadiumUrl, "/stadiums/{id}", match.getStadiumId(), "Venue not assigned"),
                        match.getRound(),
                        match.getMatchNumber(),
                        results.findByMatchId(match.getId())
                                .map(result -> result.getHomeGoals())
                                .orElse(null),
                        results.findByMatchId(match.getId())
                                .map(result -> result.getAwayGoals())
                                .orElse(null),
                        match.getStatus()))
                .toList();
    }

    public List<RefereeTournamentSummaryResponse> tournamentsByReferee(String refereeId) {
        Map<String, List<Match>> grouped = matches.findByRefereeIdOrderByDateAscTimeAsc(refereeId).stream()
                .collect(Collectors.groupingBy(Match::getTournamentId, LinkedHashMap::new, Collectors.toList()));
        return grouped.entrySet().stream()
                .map(entry -> {
                    List<Match> assigned = entry.getValue();
                    LocalDate first = assigned.stream()
                            .map(Match::getDate)
                            .filter(Objects::nonNull)
                            .min(LocalDate::compareTo)
                            .orElse(null);
                    LocalDate last = assigned.stream()
                            .map(Match::getDate)
                            .filter(Objects::nonNull)
                            .max(LocalDate::compareTo)
                            .orElse(null);
                    return new RefereeTournamentSummaryResponse(
                            name(tournamentUrl, "/tournaments/{id}", entry.getKey(), "Tournament unavailable"),
                            assigned.size(),
                            first,
                            last);
                })
                .toList();
    }

    private List<RefereePlayerOption> roster(String teamId) {
        if (teamId == null || teamId.isBlank()) return List.of();
        try {
            JsonNode roster = clients.build()
                    .get()
                    .uri(teamUrl + "/team/{id}/roster", teamId)
                    .retrieve()
                    .body(JsonNode.class);
            JsonNode rows = roster == null ? null : roster.path("players");
            if (rows == null || !rows.isArray()) return List.of();
            List<RefereePlayerOption> players = new ArrayList<>();
            for (JsonNode player : rows)
                players.add(new RefereePlayerOption(
                        player.path("id").asText(),
                        player.path("name").asText("Player unavailable"),
                        player.path("number").isNumber() ? player.path("number").asInt() : null,
                        player.path("position").asText()));
            return List.copyOf(players);
        } catch (Exception exception) {
            return List.of();
        }
    }

    private String name(String baseUrl, String path, String id, String fallback) {
        if (id == null || id.isBlank()) return fallback;
        try {
            JsonNode entity =
                    clients.build().get().uri(baseUrl + path, id).retrieve().body(JsonNode.class);
            String value = entity == null ? "" : entity.path("name").asText();
            return value.isBlank() ? fallback : value;
        } catch (Exception exception) {
            return fallback;
        }
    }
}
