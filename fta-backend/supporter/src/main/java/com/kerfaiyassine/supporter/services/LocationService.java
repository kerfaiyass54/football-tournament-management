package com.kerfaiyassine.supporter.services;

import com.kerfaiyassine.supporter.DTOs.LocationDTO;
import com.kerfaiyassine.supporter.entities.Location;
import com.kerfaiyassine.supporter.repositories.LocationRepository;
import com.kerfaiyassine.supporter.repositories.SupporterRepository;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class LocationService {
    private final LocationRepository locationRepository;
    private final SupporterRepository supporterRepository;

    public LocationService(LocationRepository locationRepository, SupporterRepository supporterRepository) {
        this.locationRepository = locationRepository;
        this.supporterRepository = supporterRepository;
    }

    private LocationDTO toDto(Location location) {
        return LocationDTO.builder()
                .id(location.getId())
                .city(location.getCity())
                .number(location.getNumber())
                .street(location.getStreet())
                .build();
    }

    public LocationDTO create(LocationDTO request) {
        Location location = new Location();
        apply(location, request);
        return toDto(locationRepository.save(location));
    }

    public LocationDTO get(String id) {
        return locationRepository
                .findById(id)
                .map(this::toDto)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Location not found"));
    }

    public LocationDTO getByCity(String city) {
        return locationRepository
                .findByCity(city)
                .map(this::toDto)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Location not found"));
    }

    public List<LocationDTO> getAll() {
        return locationRepository.findAll().stream().map(this::toDto).toList();
    }

    public Page<LocationDTO> getPage(int page, int size) {
        validatePage(page, size);
        return locationRepository.findAll(PageRequest.of(page, size)).map(this::toDto);
    }

    public LocationDTO update(String id, LocationDTO request) {
        Location location = locationRepository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Location not found"));
        apply(location, request);
        return toDto(locationRepository.save(location));
    }

    public int numberOfSupporters(String id) {
        if (!locationRepository.existsById(id))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Location not found");
        return Math.toIntExact(supporterRepository.countByLocationId(id));
    }

    public void delete(String id) {
        if (!locationRepository.existsById(id))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Location not found");
        if (supporterRepository.countByLocationId(id) > 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Location is assigned to supporters and cannot be deleted");
        }
        locationRepository.deleteById(id);
    }

    private void apply(Location location, LocationDTO request) {
        location.setCity(request.getCity());
        location.setNumber(request.getNumber());
        location.setStreet(request.getStreet());
    }

    private void validatePage(int page, int size) {
        if (page < 0 || size < 1 || size > 100)
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "page must be >= 0 and size must be between 1 and 100");
    }
}
