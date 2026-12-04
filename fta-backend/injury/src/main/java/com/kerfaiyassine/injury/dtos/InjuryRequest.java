package com.kerfaiyassine.injury.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record InjuryRequest(
        @NotNull LocalDate dateOfInjury,
        @NotNull @Positive Integer duration,
        @NotBlank @Size(max = 100) String type,
        @NotBlank @Size(max = 24) String playerId
) {}
