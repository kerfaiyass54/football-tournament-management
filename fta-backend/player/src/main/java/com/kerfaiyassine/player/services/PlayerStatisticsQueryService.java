package com.kerfaiyassine.player.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.player.dtos.PlayerStatisticsResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class PlayerStatisticsQueryService {
    private final PlayerService players;
    private final RestClient.Builder clients;

    @Value("${services.match.url:http://localhost:8057}")
    private String matchUrl;

    public PlayerStatisticsResponse statistics(String playerId) {
        players.getPlayerById(playerId);
        try {
            JsonNode rows = clients.build()
                    .get()
                    .uri(matchUrl + "/participations/player/{id}", playerId)
                    .retrieve()
                    .body(JsonNode.class);
            long appearances = 0, goals = 0, assists = 0, minutes = 0;
            double ratingTotal = 0;
            long ratedAppearances = 0;
            if (rows != null && rows.isArray()) {
                for (JsonNode row : rows) {
                    appearances++;
                    goals += row.path("goals").asLong(0);
                    assists += row.path("assists").asLong(0);
                    minutes += row.path("minutesPlayed").asLong(0);
                    if (row.hasNonNull("rating")) {
                        ratingTotal += row.path("rating").asDouble();
                        ratedAppearances++;
                    }
                }
            }
            return new PlayerStatisticsResponse(
                    appearances,
                    goals,
                    assists,
                    minutes,
                    ratedAppearances == 0 ? 0 : Math.round((ratingTotal / ratedAppearances) * 100.0) / 100.0);
        } catch (Exception exception) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "Match statistics are temporarily unavailable", exception);
        }
    }
}
