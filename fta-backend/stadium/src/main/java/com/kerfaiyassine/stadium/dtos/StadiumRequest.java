package com.kerfaiyassine.stadium.dtos;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record StadiumRequest(
        @NotBlank String name,
        @NotBlank String city,
        @NotNull @Min(1) Integer capacity,
        String builderId,
        String teamId
) {}
