package com.kerfaiyassine.supporter.controllers;

import com.kerfaiyassine.supporter.DTOs.LocationDTO;
import com.kerfaiyassine.supporter.DTOs.LocationSupporter;
import com.kerfaiyassine.supporter.DTOs.SupporterDTO;
import com.kerfaiyassine.supporter.services.LocationService;
import com.kerfaiyassine.supporter.services.SupporterService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/supporter")
@Validated
public class SupporterController {

    // use for the admin to manage the supporters and locations
    private final SupporterService supporterService;

    @PostMapping("/")
    public ResponseEntity<SupporterDTO> addSupporter(@RequestBody SupporterDTO supporter) {
        return new ResponseEntity<>(supporterService.create(supporter), HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<SupporterDTO> getSupporter(@PathVariable String id) {
        return ResponseEntity.ok(supporterService.get(id));
    }

    @GetMapping("/search/location")
    public ResponseEntity<Page<SupporterDTO>> getSupporterByLocation(
            @RequestParam String location,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(supporterService.getByLocation(location, page, size));
    }

    @GetMapping("/list")
    public ResponseEntity<List<SupporterDTO>> getAllSupporters() {
        return ResponseEntity.ok(supporterService.getAll());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSupporter(@PathVariable String id) {
        supporterService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/name/{name}")
    public ResponseEntity<SupporterDTO> getSupporterByName(@PathVariable String name) {
        return ResponseEntity.ok(supporterService.getByName(name));
    }

    @GetMapping("/search/nationality")
    public ResponseEntity<Page<SupporterDTO>> getAllSupportersByNationality(
            @RequestParam String nationality,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(supporterService.getByNationality(nationality, page, size));
    }

    @PutMapping("/location")
    public ResponseEntity<Void> assignLocation(@RequestBody LocationSupporter locationSupporter) {
        supporterService.assignLocationByNames(locationSupporter.getLocationName(), locationSupporter.getName());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/page")
    public ResponseEntity<Page<SupporterDTO>> getAllSupportersPaged(
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(supporterService.getPage(page, size));
    }

    private final LocationService locationService;

    public SupporterController(SupporterService supporterService, LocationService locationService) {
        this.supporterService = supporterService;
        this.locationService = locationService;
    }

    @PostMapping("/supporter")
    public ResponseEntity<SupporterDTO> createSupporter(@Valid @RequestBody SupporterDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(supporterService.create(request));
    }

    @GetMapping("/supporter/{id}")
    public SupporterDTO getSupporterByResourceId(@PathVariable String id) {
        return supporterService.get(id);
    }

    @GetMapping("/supporter")
    public Page<SupporterDTO> getSupporters(
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size,
            @RequestParam(required = false) String locationId,
            @RequestParam(required = false) String nationality) {
        if (locationId != null && !locationId.isBlank()) return supporterService.getByLocation(locationId, page, size);
        if (nationality != null && !nationality.isBlank())
            return supporterService.getByNationality(nationality, page, size);
        return supporterService.getPage(page, size);
    }

    @GetMapping("/supporter/list")
    public List<SupporterDTO> getAllSupportersFromResource() {
        return supporterService.getAll();
    }

    @PutMapping("/supporter/{id}")
    public SupporterDTO updateSupporter(@PathVariable String id, @Valid @RequestBody SupporterDTO request) {
        return supporterService.update(id, request);
    }

    @PatchMapping("/supporter/{id}/location")
    public SupporterDTO assignLocation(@PathVariable String id, @RequestParam String locationId) {
        return supporterService.assignLocation(id, locationId);
    }

    @DeleteMapping("/supporter/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteSupporterByResourceId(@PathVariable String id) {
        supporterService.delete(id);
    }

    @PostMapping("/location")
    public ResponseEntity<LocationDTO> createLocation(@Valid @RequestBody LocationDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(locationService.create(request));
    }

    @GetMapping("/location")
    public List<LocationDTO> getLocations() {
        return locationService.getAll();
    }

    @GetMapping("/location/page")
    public Page<LocationDTO> getLocationsPage(
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return locationService.getPage(page, size);
    }

    @GetMapping("/location/{id}")
    public LocationDTO getLocation(@PathVariable String id) {
        return locationService.get(id);
    }

    @PutMapping("/location/{id}")
    public LocationDTO updateLocation(@PathVariable String id, @Valid @RequestBody LocationDTO request) {
        return locationService.update(id, request);
    }

    @GetMapping("/location/{id}/supporters/count")
    public int getLocationSupporterCount(@PathVariable String id) {
        return locationService.numberOfSupporters(id);
    }

    @DeleteMapping("/location/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteLocation(@PathVariable String id) {
        locationService.delete(id);
    }
}
