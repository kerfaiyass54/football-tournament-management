package com.kerfaiyassine.supporter.controllers;

import com.kerfaiyassine.supporter.DTOs.SupporterDetailsResponse;
import com.kerfaiyassine.supporter.entities.Location;
import com.kerfaiyassine.supporter.entities.Supporter;
import com.kerfaiyassine.supporter.repositories.LocationRepository;
import com.kerfaiyassine.supporter.repositories.SupporterRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@CrossOrigin
@RequestMapping("/supporters")
@RequiredArgsConstructor
public class SupporterDetailsController {
    private final SupporterRepository supporters;
    private final LocationRepository locations;

    //use for the supporter details page, to show the supporter information and location information

    @GetMapping("/{id}/details")
    public SupporterDetailsResponse details(@PathVariable String id) {
        Supporter supporter = supporters.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Supporter not found"));
        Location location = supporter.getLocationId() == null ? null
                : locations.findById(supporter.getLocationId()).orElse(null);
        return new SupporterDetailsResponse(
                supporter.getId(), supporter.getName(), supporter.getAge(), supporter.getNationality(),
                supporter.getLocationId(),
                location == null ? "Location not assigned" : location.getCity(),
                location == null ? "" : location.getStreet(),
                location == null ? null : location.getNumber(),
                location == null || location.getContinent() == null ? "" : location.getContinent().name()
        );
    }
}
