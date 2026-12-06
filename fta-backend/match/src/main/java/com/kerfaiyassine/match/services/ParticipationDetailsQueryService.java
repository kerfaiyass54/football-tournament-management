package com.kerfaiyassine.match.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.match.dtos.ParticipationDetailsResponse;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
@RequiredArgsConstructor
public class ParticipationDetailsQueryService {
    private final ResultService results;
    private final RestClient.Builder clients;

    @Value("${services.player.url:http://localhost:8051}")
    private String playerUrl;

    public List<ParticipationDetailsResponse> byMatch(String matchId) {
        return results.matchPlayers(matchId).stream()
                .map(p -> {
                    JsonNode player = player(p.getPlayerId());
                    return new ParticipationDetailsResponse(
                            p.getId(),
                            player.path("name").asText("Player unavailable"),
                            player.path("number").isNumber()
                                    ? player.path("number").asInt()
                                    : null,
                            player.path("position").asText(),
                            p.getMinutesPlayed(),
                            p.getRating(),
                            p.getCards(),
                            p.getGoals(),
                            p.getAssists(),
                            p.getPredictedRating(),
                            p.getRatingModelVersion(),
                            p.getAgentCalculatedAt());
                })
                .toList();
    }

    private JsonNode player(String id) {
        try {
            return clients.build()
                    .get()
                    .uri(playerUrl + "/player/{id}/details", id)
                    .retrieve()
                    .body(JsonNode.class);
        } catch (Exception e) {
            return clients.build()
                    .get()
                    .uri(playerUrl + "/player/{id}", id)
                    .retrieve()
                    .body(JsonNode.class);
        }
    }
}
