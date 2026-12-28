package com.kerfaiyassine.builder.services;

import com.kerfaiyassine.builder.DTOs.BuilderDTO;
import com.kerfaiyassine.builder.DTOs.ExpertiseStats;
import com.kerfaiyassine.builder.DTOs.YearsMaxMin;
import com.kerfaiyassine.builder.entities.Builder;
import com.kerfaiyassine.builder.events.RoleProfileEventPublisher;
import com.kerfaiyassine.builder.enums.Expertise;
import com.kerfaiyassine.builder.repositories.BuilderRepository;
import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class BuilderService {
    private final BuilderRepository builderRepository;
    private final RoleProfileEventPublisher roleProfileEvents;

    public BuilderDTO mapToDTO(Builder builder) {
        BuilderDTO dto = new BuilderDTO();
        dto.setId(builder.getId());
        dto.setName(builder.getName());
        dto.setPrice(builder.getPrice());
        dto.setExpertise(builder.getExpertise());
        dto.setNationality(builder.getNationality());
        dto.setYearEstablished(builder.getYearEstablished());
        return dto;
    }

    @CacheEvict(
            value = {
                "builders",
                "builders_pages",
                "builders_by_nationality",
                "builders_by_expertise",
                "builders_stats",
                "builders_years",
                "builders_nationality"
            },
            allEntries = true)
    public BuilderDTO createBuilder(BuilderDTO request) {
        Builder builder = new Builder();
        builder.setName(request.getName());
        builder.setExpertise(request.getExpertise());
        builder.setPrice(request.getPrice());
        builder.setNationality(request.getNationality());
        builder.setYearEstablished(request.getYearEstablished());
        Builder saved = builderRepository.save(builder);
        roleProfileEvents.publish(saved.getId().toString(), saved.getName());
        return mapToDTO(saved);
    }

    @CacheEvict(
            value = {
                "builders",
                "builders_pages",
                "builders_by_nationality",
                "builders_by_expertise",
                "builders_stats",
                "builders_years",
                "builders_nationality"
            },
            allEntries = true)
    public BuilderDTO updateBuilder(Integer id, BuilderDTO request) {
        Builder builder = builderRepository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Builder not found"));
        builder.setName(request.getName());
        builder.setNationality(request.getNationality());
        builder.setExpertise(request.getExpertise());
        builder.setYearEstablished(request.getYearEstablished());
        builder.setPrice(request.getPrice());
        Builder saved = builderRepository.save(builder);
        roleProfileEvents.publish(saved.getId().toString(), saved.getName());
        return mapToDTO(saved);
    }

    @Cacheable(value = "builders", key = "#id")
    public BuilderDTO getBuilderById(Integer id) {
        return builderRepository
                .findById(id)
                .map(this::mapToDTO)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Builder not found"));
    }

    @Cacheable(value = "builders_by_nationality", key = "#nationality + '-' + #page + '-' + #size")
    public List<BuilderDTO> getBuilderByNationality(String nationality, int page, int size) {
        return builderRepository
                .findBuilderByNationality(nationality, PageRequest.of(page, size))
                .map(this::mapToDTO)
                .toList();
    }

    @Cacheable(value = "builders_by_expertise", key = "#expertise + '-' + #page + '-' + #size")
    public List<BuilderDTO> getBuilderByExpertise(Expertise expertise, int page, int size) {
        return builderRepository
                .findBuildersByExpertise(expertise, PageRequest.of(page, size))
                .map(this::mapToDTO)
                .toList();
    }

    @CacheEvict(
            value = {
                "builders",
                "builders_pages",
                "builders_by_nationality",
                "builders_by_expertise",
                "builders_stats",
                "builders_years",
                "builders_nationality"
            },
            allEntries = true)
    public void updateBuilderPrice(Integer id, BigDecimal price) {
        Builder builder = builderRepository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Builder not found"));
        if (price == null || price.signum() <= 0)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Price must be positive");
        builder.setPrice(price);
        builderRepository.save(builder);
    }

    @Cacheable(value = "builders_pages", key = "#page + '-' + #size")
    public Page<BuilderDTO> getAllBuilders(int page, int size) {
        return builderRepository.findAll(PageRequest.of(page, size)).map(this::mapToDTO);
    }

    @Cacheable("builders_stats")
    public ExpertiseStats countBuilders(Expertise expertise) {
        int count = (int) builderRepository.findAll().stream()
                .filter(b -> b.getExpertise() == expertise)
                .count();
        return new ExpertiseStats(expertise, count);
    }

    @Cacheable("builders_years")
    public YearsMaxMin getYoungestAndOldest() {
        List<Integer> years = builderRepository.findAll().stream()
                .map(Builder::getYearEstablished)
                .toList();
        YearsMaxMin result = new YearsMaxMin();
        result.setMinYear(years.isEmpty() ? 0 : Collections.min(years));
        result.setMaxYear(years.isEmpty() ? 0 : Collections.max(years));
        return result;
    }

    @Cacheable("builders_nationality")
    public String getMostNationality() {
        return builderRepository.findAll().stream()
                .collect(Collectors.groupingBy(Builder::getNationality, Collectors.counting()))
                .entrySet()
                .stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse("N/A");
    }

    @CacheEvict(
            value = {
                "builders",
                "builders_pages",
                "builders_by_nationality",
                "builders_by_expertise",
                "builders_stats",
                "builders_years",
                "builders_nationality"
            },
            allEntries = true)
    public void deleteBuilder(Integer id) {
        if (!builderRepository.existsById(id))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Builder not found");
        builderRepository.deleteById(id);
    }
}
