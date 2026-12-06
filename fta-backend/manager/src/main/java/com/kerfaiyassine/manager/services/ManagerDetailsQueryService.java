package com.kerfaiyassine.manager.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.manager.dtos.ManagerDetailsResponse;
import com.kerfaiyassine.manager.entities.Manager;
import com.kerfaiyassine.manager.repositories.ManagerRepository;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class ManagerDetailsQueryService {
    private final ManagerRepository managerRepository;
    private final RestClient.Builder restClientBuilder;

    @Value("${services.team.url:http://localhost:8054}")
    private String teamBaseUrl;

    public ManagerDetailsResponse getDetails(String managerId) {
        Manager manager = managerRepository
                .findById(managerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Manager not found"));
        List<String> names = new ArrayList<>();
        if (manager.getTeamIds() != null) {
            for (String teamId : manager.getTeamIds()) {
                try {
                    JsonNode team = restClientBuilder
                            .build()
                            .get()
                            .uri(teamBaseUrl + "/team/{id}", teamId)
                            .retrieve()
                            .body(JsonNode.class);
                    if (team != null && !team.path("name").asText().isBlank())
                        names.add(team.path("name").asText());
                } catch (Exception ignored) {
                    names.add("Team unavailable");
                }
            }
        }
        return new ManagerDetailsResponse(
                manager.getId(),
                manager.getName(),
                manager.getYearOfBirth(),
                manager.getNationality(),
                manager.getStatus(),
                manager.getCareerStatus(),
                List.copyOf(names));
    }
}
