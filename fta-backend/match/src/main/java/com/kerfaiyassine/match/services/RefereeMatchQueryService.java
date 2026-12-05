package com.kerfaiyassine.match.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.match.dtos.RefereeMatchDetailsResponse;
import com.kerfaiyassine.match.entities.Match;
import com.kerfaiyassine.match.repositories.MatchRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RefereeMatchQueryService {
    private final MatchRepository matches;
    private final RestClient.Builder clients;
    @Value("${services.team.url:http://localhost:8054}") private String teamUrl;
    @Value("${services.tournament.url:http://localhost:8056}") private String tournamentUrl;
    @Value("${services.stadium.url:http://localhost:8059}") private String stadiumUrl;

    public List<RefereeMatchDetailsResponse> byReferee(String refereeId) {
        List<Match> assigned = matches.findByRefereeIdOrderByDateAscTimeAsc(refereeId);
        return assigned.stream().map(match -> new RefereeMatchDetailsResponse(
                match.getId(), match.getDate(), match.getTime(),
                name(teamUrl, "/team/{id}", match.getHomeTeamId(), "Team unavailable"),
                name(teamUrl, "/team/{id}", match.getAwayTeamId(), "Team unavailable"),
                name(tournamentUrl, "/tournaments/{id}", match.getTournamentId(), "Tournament unavailable"),
                name(stadiumUrl, "/stadiums/{id}", match.getStadiumId(), "Venue not assigned"),
                match.getRound(), match.getMatchNumber(), match.getStatus()
        )).toList();
    }

    private String name(String baseUrl, String path, String id, String fallback) {
        if (id == null || id.isBlank()) return fallback;
        try {
            JsonNode entity = clients.build().get().uri(baseUrl + path, id).retrieve().body(JsonNode.class);
            String value = entity == null ? "" : entity.path("name").asText();
            return value.isBlank() ? fallback : value;
        } catch (Exception exception) {
            return fallback;
        }
    }
}
