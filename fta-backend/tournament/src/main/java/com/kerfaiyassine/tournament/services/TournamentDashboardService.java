package com.kerfaiyassine.tournament.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.kerfaiyassine.tournament.dtos.TournamentDashboardResponse;
import com.kerfaiyassine.tournament.entities.Tournament;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
@RequiredArgsConstructor
@Slf4j
public class TournamentDashboardService {
    private final TournamentService tournamentService;
    private final RestClient.Builder restClientBuilder;
    private final ObjectMapper objectMapper;

    @Value("${services.tournament-statistics.url:http://localhost:8033}")
    private String statisticsAgentUrl;

    public TournamentDashboardResponse getDashboard() {
        List<JsonNode> running = new ArrayList<>();
        List<JsonNode> upcoming = new ArrayList<>();
        List<JsonNode> finished = new ArrayList<>();
        List<JsonNode> cancelled = new ArrayList<>();
        List<String> unavailable = new ArrayList<>();

        for (Tournament tournament : tournamentService.all()) {
            JsonNode item;
            try {
                item = restClientBuilder
                        .baseUrl(statisticsAgentUrl)
                        .build()
                        .get()
                        .uri("/tournaments/{id}/statistics", tournament.getId())
                        .retrieve()
                        .body(JsonNode.class);
                if (item == null) throw new IllegalStateException("Empty statistics response");
            } catch (Exception exception) {
                log.warn(
                        "Statistics agent unavailable for tournament {}: {}",
                        tournament.getId(),
                        exception.getMessage());
                unavailable.add("statistics-agent:" + tournament.getId());
                item = fallback(tournament);
            }

            String classification = item.path("classification").asText(classify(tournament));
            switch (classification) {
                case "RUNNING" -> running.add(item);
                case "FINISHED" -> finished.add(item);
                case "CANCELLED" -> cancelled.add(item);
                default -> upcoming.add(item);
            }
        }

        return new TournamentDashboardResponse(
                List.copyOf(running),
                List.copyOf(upcoming),
                List.copyOf(finished),
                List.copyOf(cancelled),
                List.copyOf(unavailable));
    }

    private ObjectNode fallback(Tournament tournament) {
        ObjectNode item = objectMapper.valueToTree(tournament);
        item.put("tournamentId", tournament.getId());
        item.put("classification", classify(tournament));
        item.put(
                "registeredTeams",
                tournament.getTeamIds() == null ? 0 : tournament.getTeamIds().size());
        item.put("expectedTeams", tournament.getNbrTeams() == null ? 0 : tournament.getNbrTeams());
        item.put("teamCount", 0);
        item.put("totalSquadPlayers", 0);
        item.put("totalMatchesPlayed", 0);
        item.put("averagePoints", 0);
        item.put("totalTeamBudget", "0");
        item.put("completionPercent", 0);
        item.putArray("teams");
        item.putArray("insights");
        return item;
    }

    private String classify(Tournament tournament) {
        if (tournament.getStatus() != null && tournament.getStatus().name().equals("CANCELLED")) return "CANCELLED";
        if (tournament.getStatus() != null && tournament.getStatus().name().equals("COMPLETED")) return "FINISHED";
        LocalDate today = LocalDate.now();
        if (tournament.getDateStart() != null && tournament.getDateEnd() != null) {
            if (tournament.getDateEnd().isBefore(today)) return "FINISHED";
            if (!tournament.getDateStart().isAfter(today)) return "RUNNING";
        }
        return "UPCOMING";
    }
}
