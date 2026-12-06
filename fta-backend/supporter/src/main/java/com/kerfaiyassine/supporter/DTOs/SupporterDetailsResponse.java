package com.kerfaiyassine.supporter.DTOs;

public record SupporterDetailsResponse(
        String id,
        String name,
        Integer age,
        String nationality,
        String locationId,
        String locationName,
        String locationStreet,
        Integer locationNumber,
        String continent) {}
