package com.kerfaiyassine.builder.services;

import com.kerfaiyassine.builder.entities.Builder;
import com.kerfaiyassine.builder.repositories.BuilderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.Set;

@Service
@RequiredArgsConstructor
public class BuilderFacilityService {
    private final BuilderRepository builderRepository;
    private final RestClient.Builder restClientBuilder;

    @Value("${services.stadium.base-url:http://localhost:8059}")
    private String stadiumBaseUrl;
    @Value("${services.train.base-url:http://localhost:8040}")
    private String trainBaseUrl;

    public Set<String> getStadiumIds(Integer builderId) { return requireBuilder(builderId).getStadiumIds(); }
    public Set<String> getFieldIds(Integer builderId) { return requireBuilder(builderId).getFieldIds(); }

    public Set<String> linkStadium(Integer builderId, String stadiumId) {
        Builder builder = requireBuilder(builderId);
        restClientBuilder.build().get().uri(stadiumBaseUrl + "/stadiums/{id}", stadiumId).retrieve().toBodilessEntity();
        builder.getStadiumIds().add(stadiumId);
        return builderRepository.save(builder).getStadiumIds();
    }

    public Set<String> unlinkStadium(Integer builderId, String stadiumId) {
        Builder builder = requireBuilder(builderId);
        builder.getStadiumIds().remove(stadiumId);
        return builderRepository.save(builder).getStadiumIds();
    }

    public Set<String> linkField(Integer builderId, String fieldId) {
        Builder builder = requireBuilder(builderId);
        restClientBuilder.build().get().uri(trainBaseUrl + "/fields/{id}", fieldId).retrieve().toBodilessEntity();
        builder.getFieldIds().add(fieldId);
        return builderRepository.save(builder).getFieldIds();
    }

    public Set<String> unlinkField(Integer builderId, String fieldId) {
        Builder builder = requireBuilder(builderId);
        builder.getFieldIds().remove(fieldId);
        return builderRepository.save(builder).getFieldIds();
    }

    private Builder requireBuilder(Integer id) {
        return builderRepository.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Builder not found"));
    }
}
