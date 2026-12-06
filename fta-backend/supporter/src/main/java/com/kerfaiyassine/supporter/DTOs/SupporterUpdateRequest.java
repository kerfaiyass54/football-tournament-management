package com.kerfaiyassine.supporter.DTOs;

import jakarta.validation.constraints.*;

public record SupporterUpdateRequest(
        @NotBlank @Size(max = 100) String name,
        @NotNull @Min(0) @Max(120) Integer age,
        @NotBlank @Size(max = 100) String nationality,
        @NotBlank String locationId) {}
