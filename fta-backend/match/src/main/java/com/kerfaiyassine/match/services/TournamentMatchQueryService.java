package com.kerfaiyassine.match.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.match.dtos.TournamentMatchDetailsResponse;
import com.kerfaiyassine.match.repositories.MatchRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
@RequiredArgsConstructor
public class TournamentMatchQueryService {
    private final MatchRepository matches;
    private final RestClient.Builder clients;

    @Value("${services.team.url:http://localhost:8054}")
    private String teamUrl;

    @Value("${services.stadium.url:http://localhost:8059}")
    private String stadiumUrl;

    @Value("${services.referee.url:http://localhost:8100}")
    private String refereeUrl;

    public List<TournamentMatchDetailsResponse> byTournament(String tournamentId) {
        return matches.findByTournamentIdOrderByDateAscTimeAsc(tournamentId).stream()
                .map(m -> new TournamentMatchDetailsResponse(
                        m.getId(),
                        m.getDate(),
                        m.getTime(),
                        name(teamUrl, "/team/{id}", m.getHomeTeamId(), "Team unavailable"),
                        name(teamUrl, "/team/{id}", m.getAwayTeamId(), "Team unavailable"),
                        name(stadiumUrl, "/stadiums/{id}", m.getStadiumId(), "Venue not assigned"),
                        name(refereeUrl, "/referee/{id}", m.getRefereeId(), "Not assigned"),
                        m.getRound(),
                        m.getStatus()))
                .toList();
    }

    private String name(String base, String path, String id, String fallback) {
        if (id == null || id.isBlank()) return fallback;
        try {
            JsonNode n = clients.build().get().uri(base + path, id).retrieve().body(JsonNode.class);
            String v = n == null ? "" : n.path("name").asText();
            return v.isBlank() ? fallback : v;
        } catch (Exception e) {
            return fallback;
        }
    }
}
