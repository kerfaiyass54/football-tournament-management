package com.kerfaiyassine.builder.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.builder.DTOs.BuilderDetailsResponse;
import com.kerfaiyassine.builder.entities.Builder;
import com.kerfaiyassine.builder.repositories.BuilderRepository;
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
public class BuilderDetailsQueryService {
    private final BuilderRepository repository;
    private final RestClient.Builder clients;

    @Value("${services.stadium.base-url:http://localhost:8059}")
    private String stadiumUrl;

    @Value("${services.train.base-url:http://localhost:8040}")
    private String trainUrl;

    public BuilderDetailsResponse details(Integer id) {
        Builder builder = repository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Builder not found"));
        List<String> stadiumNames = resolveNames(builder.getStadiumIds(), stadiumUrl, "/stadiums/{id}");
        List<String> fieldNames = resolveNames(builder.getFieldIds(), trainUrl, "/fields/{id}");
        return new BuilderDetailsResponse(
                builder.getId(),
                builder.getName(),
                builder.getNationality(),
                builder.getExpertise(),
                builder.getYearEstablished(),
                builder.getPrice(),
                stadiumNames,
                fieldNames);
    }

    private List<String> resolveNames(Iterable<String> ids, String baseUrl, String path) {
        List<String> names = new ArrayList<>();
        if (ids == null) return names;
        for (String id : ids) {
            try {
                JsonNode entity =
                        clients.build().get().uri(baseUrl + path, id).retrieve().body(JsonNode.class);
                String name = entity == null ? "" : entity.path("city").asText();
                names.add(name.isBlank() ? "Unavailable facility" : "Field in " + name);
            } catch (Exception exception) {
                names.add("Unavailable facility");
            }
        }
        return List.copyOf(names);
    }
}
