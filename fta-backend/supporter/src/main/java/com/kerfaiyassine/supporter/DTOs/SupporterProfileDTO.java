package com.kerfaiyassine.supporter.DTOs;

import com.kerfaiyassine.supporter.entities.Location;

public record SupporterProfileDTO(
        String id, String name, Integer age, String nationality, String locationId, Location location) {}
