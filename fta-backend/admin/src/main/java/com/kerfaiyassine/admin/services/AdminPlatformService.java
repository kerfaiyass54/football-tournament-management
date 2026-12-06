package com.kerfaiyassine.admin.services;

import com.fasterxml.jackson.databind.JsonNode;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminPlatformService {
    private final RestClient.Builder clients;
    private final KeycloakAdminService keycloak;
    @Value("${services.player-url:http://localhost:8051}") private String playerUrl;
    @Value("${services.team-url:http://localhost:8054}") private String teamUrl;
    @Value("${services.manager-url:http://localhost:8052}") private String managerUrl;
    @Value("${services.referee-url:http://localhost:8100}") private String refereeUrl;
    @Value("${services.organizer-url:http://localhost:8084}") private String organizerUrl;
    @Value("${services.supporter-url:http://localhost:8091}") private String supporterUrl;
    @Value("${services.tournament-url:http://localhost:8056}") private String tournamentUrl;
    @Value("${services.match-url:http://localhost:8057}") private String matchUrl;
    @Value("${services.stadium-url:http://localhost:8059}") private String stadiumUrl;
    @Value("${services.builder-url:http://localhost:8053}") private String builderUrl;

    public Map<String, Object> statistics() {
        Map<String, Object> counts = new LinkedHashMap<>();
        counts.put("users", safeUserCount());
        counts.put("players", count(playerUrl, "/player/?page=0&size=1"));
        counts.put("teams", count(teamUrl, "/team?page=0&size=1"));
        counts.put("managers", count(managerUrl, "/manager/?page=0&size=1"));
        counts.put("referees", count(refereeUrl, "/referee?page=0&size=1"));
        counts.put("organizers", count(organizerUrl, "/organizer/?page=0&size=1"));
        counts.put("supporters", count(supporterUrl, "/supporter/page?page=0&size=1"));
        counts.put("builders", count(builderUrl, "/builder/?page=0&size=1"));
        counts.put("locations", count(supporterUrl, "/location"));
        counts.put("tournaments", count(tournamentUrl, "/tournaments"));
        counts.put("matches", count(matchUrl, "/matches"));
        counts.put("stadiums", count(stadiumUrl, "/stadiums?page=0&size=1"));
        return counts;
    }

    private long safeUserCount() {
        try { return keycloak.countUsers(); }
        catch (Exception exception) { return -1; }
    }

    private long count(String baseUrl, String path) {
        try {
            JsonNode result = clients.baseUrl(baseUrl).build().get().uri(path).retrieve().body(JsonNode.class);
            if (result == null) return -1;
            if (result.isArray()) return result.size();
            if (result.has("totalElements")) return result.path("totalElements").asLong(-1);
            if (result.path("content").isArray()) return result.path("content").size();
            return 0;
        } catch (Exception exception) {
            return -1;
        }
    }
}
