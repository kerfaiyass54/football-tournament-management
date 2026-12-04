package com.kerfaiyassine.manager.dtos;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record ManagerOfferRequest(
        @NotBlank String managerId,
        @NotBlank String teamId,
        @NotNull @Min(1) Integer duration,
        @NotNull @Min(1900) Integer yearStart,
        @NotNull @DecimalMin("0.01") BigDecimal salary,
        @NotNull Boolean renewable
) {}
