package com.kerfaiyassine.team.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.team.dto.TeamDTO;
import com.kerfaiyassine.team.dto.TeamManagerInfoResponse;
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
public class TeamManagerInfoService {
    private final TeamService teamService;
    private final RestClient.Builder restClientBuilder;

    @Value("${services.manager.url:http://localhost:8052}")
    private String managerServiceUrl;

    public TeamManagerInfoResponse getManagers(String teamId) {
        TeamDTO team = teamService.get(teamId);
        List<JsonNode> managers = new ArrayList<>();
        List<String> unavailable = new ArrayList<>();

        if (team.getManagerIds() != null) {
            for (String managerId : team.getManagerIds()) {
                try {
                    JsonNode manager = restClientBuilder
                            .baseUrl(managerServiceUrl)
                            .build()
                            .get()
                            .uri("/manager/{managerId}", managerId)
                            .retrieve()
                            .body(JsonNode.class);
                    if (manager != null) managers.add(manager);
                    else unavailable.add("manager:" + managerId);
                } catch (Exception exception) {
                    log.warn("Unable to retrieve manager {}: {}", managerId, exception.getMessage());
                    unavailable.add("manager:" + managerId);
                }
            }
        }

        return new TeamManagerInfoResponse(team, List.copyOf(managers), List.copyOf(unavailable));
    }
}
