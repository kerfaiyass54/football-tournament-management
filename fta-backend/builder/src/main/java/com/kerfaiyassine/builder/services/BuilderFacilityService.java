package com.kerfaiyassine.builder.services;

import com.kerfaiyassine.builder.entities.Builder;
import com.kerfaiyassine.builder.repositories.BuilderRepository;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class BuilderFacilityService {
    private final BuilderRepository builderRepository;

    public Set<String> getFieldIds(Integer builderId) {
        return requireBuilder(builderId).getFieldIds();
    }

    public Set<String> addField(Integer builderId, String fieldId) {
        Builder builder = requireBuilder(builderId);
        builder.getFieldIds().add(fieldId);
        return builderRepository.save(builder).getFieldIds();
    }

    public Set<String> removeField(Integer builderId, String fieldId) {
        Builder builder = requireBuilder(builderId);
        builder.getFieldIds().remove(fieldId);
        return builderRepository.save(builder).getFieldIds();
    }

    private Builder requireBuilder(Integer builderId) {
        return builderRepository.findById(builderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Builder not found"));
    }
}
