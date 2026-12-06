package com.kerfaiyassine.team.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.team.dto.TeamLineupRequest;
import com.kerfaiyassine.team.dto.TeamLineupResponse;
import com.kerfaiyassine.team.dto.TeamRosterResponse;
import com.kerfaiyassine.team.entities.TeamLineup;
import com.kerfaiyassine.team.repositories.TeamLineupRepository;
import java.time.Instant;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class TeamLineupService {
    private final TeamLineupRepository lineups;
    private final TeamRosterService rosterService;
    private final TeamService teamService;
    private final RestClient.Builder clients;

    @Value("${services.match.url:http://localhost:8057}")
    private String matchUrl;

    @Value("${services.player.url:http://localhost:8051}")
    private String playerUrl;

    public TeamLineupResponse get(String teamId, String matchId) {
        TeamLineup lineup = lineups.findByTeamIdAndMatchId(teamId, matchId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lineup not found for this match"));
        return response(lineup);
    }

    public TeamLineupResponse save(String teamId, String matchId, TeamLineupRequest request) {
        teamService.get(teamId);
        validateMatch(teamId, matchId);
        TeamRosterResponse roster = rosterService.getRoster(teamId);
        Map<String, JsonNode> players = roster.players().stream()
                .filter(p -> p.hasNonNull("id"))
                .collect(Collectors.toMap(p -> p.path("id").asText(), Function.identity(), (a, b) -> a));
        List<String> starters = request.startingPlayerIds();
        List<String> bench = request.benchPlayerIds() == null ? List.of() : request.benchPlayerIds();
        Set<String> selected = new HashSet<>();
        for (String id : starters) {
            if (!selected.add(id) || !players.containsKey(id))
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Starting lineup contains a duplicate or non-roster player");
            if ("RETIRED".equals(players.get(id).path("situation").asText()))
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Retired players cannot be selected for a matchday lineup");
        }
        for (String id : bench) {
            if (!selected.add(id) || !players.containsKey(id))
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Bench contains a duplicate or non-roster player");
            if ("RETIRED".equals(players.get(id).path("situation").asText()))
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Retired players cannot be selected for the bench");
        }

        TeamLineup previous = lineups.findByTeamIdAndMatchId(teamId, matchId).orElse(null);
        if (previous != null) {
            Set<String> previousIds = new HashSet<>();
            if (previous.getStartingPlayerIds() != null) previousIds.addAll(previous.getStartingPlayerIds());
            if (previous.getBenchPlayerIds() != null) previousIds.addAll(previous.getBenchPlayerIds());
            for (String playerId : previousIds) {
                if (!selected.contains(playerId)) setSituation(playerId, "AVAILABLE");
            }
        }
        for (String playerId : starters) setSituation(playerId, "LINEUP");
        for (String playerId : bench) setSituation(playerId, "BENCH");

        TeamLineup lineup = previous == null ? new TeamLineup() : previous;
        lineup.setTeamId(teamId);
        lineup.setMatchId(matchId);
        lineup.setFormation(request.formation());
        lineup.setStartingPlayerIds(List.copyOf(starters));
        lineup.setBenchPlayerIds(List.copyOf(bench));
        lineup.setUpdatedAt(Instant.now());
        return response(lineups.save(lineup));
    }

    private void validateMatch(String teamId, String matchId) {
        try {
            JsonNode match = clients.build().get().uri(matchUrl + "/matches/{id}", matchId).retrieve().body(JsonNode.class);
            if (match == null || (!teamId.equals(match.path("homeTeamId").asText()) && !teamId.equals(match.path("awayTeamId").asText())))
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The selected match does not belong to this team");
            String status = match.path("status").asText();
            if (!"SCHEDULED".equals(status) && !"POSTPONED".equals(status))
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Lineups can only be changed before kickoff");
        } catch (ResponseStatusException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Match service could not validate the fixture", exception);
        }
    }

    private void setSituation(String playerId, String situation) {
        try {
            clients.build().patch()
                    .uri(playerUrl + "/player/{id}/situation?situation={situation}", playerId, situation)
                    .retrieve().toBodilessEntity();
        } catch (Exception exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Player roster status could not be updated", exception);
        }
    }

    private TeamLineupResponse response(TeamLineup lineup) {
        TeamRosterResponse roster = rosterService.getRoster(lineup.getTeamId());
        List<JsonNode> currentPlayers = roster.players();
        Map<String, JsonNode> players = currentPlayers.stream()
                .filter(player -> player.hasNonNull("id"))
                .collect(Collectors.toMap(player -> player.path("id").asText(), Function.identity(), (a, b) -> a));
        // Persisted IDs scope the lineup to this match; current Player situations determine membership.
        List<String> starterIds = (lineup.getStartingPlayerIds() == null ? List.<String>of() : lineup.getStartingPlayerIds())
                .stream().filter(id -> players.containsKey(id)
                        && "LINEUP".equalsIgnoreCase(players.get(id).path("situation").asText()))
                .toList();
        List<String> benchIds = (lineup.getBenchPlayerIds() == null ? List.<String>of() : lineup.getBenchPlayerIds())
                .stream().filter(id -> players.containsKey(id)
                        && "BENCH".equalsIgnoreCase(players.get(id).path("situation").asText()))
                .toList();
        return new TeamLineupResponse(
                lineup.getTeamId(), roster.team().getName(), lineup.getMatchId(), lineup.getFormation(),
                items(starterIds, players), items(benchIds, players), lineup.getUpdatedAt());
    }

    private List<TeamLineupResponse.PlayerLineupItem> items(List<String> ids, Map<String, JsonNode> players) {
        return ids.stream().map(players::get).filter(Objects::nonNull)
                .map(player -> new TeamLineupResponse.PlayerLineupItem(
                        player.path("id").asText(), player.path("name").asText(),
                        player.path("number").isNumber() ? player.path("number").asInt() : null,
                        player.path("position").asText()))
                .toList();
    }
}