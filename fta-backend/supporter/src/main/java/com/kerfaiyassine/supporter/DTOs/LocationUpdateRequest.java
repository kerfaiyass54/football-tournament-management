package com.kerfaiyassine.supporter.DTOs;

import jakarta.validation.constraints.NotBlank;

public record LocationUpdateRequest(@NotBlank String locationId) {}
