package com.kerfaiyassine.supporter.services;

import com.kerfaiyassine.supporter.DTOs.SupporterDTO;
import com.kerfaiyassine.supporter.entities.Location;
import com.kerfaiyassine.supporter.entities.Supporter;
import com.kerfaiyassine.supporter.events.RoleProfileEventPublisher;
import com.kerfaiyassine.supporter.repositories.LocationRepository;
import com.kerfaiyassine.supporter.repositories.SupporterRepository;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SupporterService {
    private final SupporterRepository supporterRepository;
    private final LocationRepository locationRepository;
    private final RoleProfileEventPublisher roleProfileEvents;

    public SupporterService(SupporterRepository supporterRepository, LocationRepository locationRepository, RoleProfileEventPublisher roleProfileEvents) {
        this.supporterRepository = supporterRepository;
        this.locationRepository = locationRepository;
        this.roleProfileEvents = roleProfileEvents;
    }

    private SupporterDTO toDto(Supporter supporter) {
        return SupporterDTO.builder()
                .id(supporter.getId())
                .name(supporter.getName())
                .age(supporter.getAge())
                .nationality(supporter.getNationality())
                .locationId(supporter.getLocationId())
                .build();
    }

    public SupporterDTO create(SupporterDTO request) {
        Supporter supporter = new Supporter();
        apply(supporter, request);
        Supporter saved = supporterRepository.save(supporter);
        roleProfileEvents.publish(saved.getId(), saved.getName());
        return toDto(saved);
    }

    public SupporterDTO get(String id) {
        return supporterRepository
                .findById(id)
                .map(this::toDto)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Supporter not found"));
    }

    public SupporterDTO getByName(String name) {
        return supporterRepository
                .findByName(name)
                .map(this::toDto)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Supporter not found"));
    }

    public Page<SupporterDTO> getPage(int page, int size) {
        validatePage(page, size);
        return supporterRepository.findAll(PageRequest.of(page, size)).map(this::toDto);
    }

    public Page<SupporterDTO> getByLocation(String locationId, int page, int size) {
        validatePage(page, size);
        return supporterRepository
                .findByLocationId(locationId, PageRequest.of(page, size))
                .map(this::toDto);
    }

    public Page<SupporterDTO> getByNationality(String nationality, int page, int size) {
        validatePage(page, size);
        return supporterRepository
                .findByNationality(nationality, PageRequest.of(page, size))
                .map(this::toDto);
    }

    public List<SupporterDTO> getAll() {
        return supporterRepository.findAll().stream().map(this::toDto).toList();
    }

    public SupporterDTO update(String id, SupporterDTO request) {
        Supporter supporter = supporterRepository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Supporter not found"));
        apply(supporter, request);
        Supporter saved = supporterRepository.save(supporter);
        roleProfileEvents.publish(saved.getId(), saved.getName());
        return toDto(saved);
    }

    public SupporterDTO assignLocation(String id, String locationId) {
        Supporter supporter = supporterRepository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Supporter not found"));
        if (!locationRepository.existsById(locationId))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Location not found");
        supporter.setLocationId(locationId);
        return toDto(supporterRepository.save(supporter));
    }

    public SupporterDTO assignLocationByNames(String locationName, String supporterName) {
        Location location = locationRepository
                .findByCity(locationName)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Location not found"));
        Supporter supporter = supporterRepository
                .findByName(supporterName)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Supporter not found"));
        supporter.setLocationId(location.getId());
        return toDto(supporterRepository.save(supporter));
    }

    public void delete(String id) {
        if (!supporterRepository.existsById(id))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Supporter not found");
        supporterRepository.deleteById(id);
    }

    private void apply(Supporter supporter, SupporterDTO request) {
        supporter.setName(request.getName());
        supporter.setAge(request.getAge());
        supporter.setNationality(request.getNationality());
        if (request.getLocationId() != null && !request.getLocationId().isBlank()) {
            Location location = locationRepository
                    .findById(request.getLocationId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown locationId"));
            supporter.setLocationId(location.getId());
        } else {
            supporter.setLocationId(null);
        }
    }

    private void validatePage(int page, int size) {
        if (page < 0 || size < 1 || size > 100)
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "page must be >= 0 and size must be between 1 and 100");
    }
}
