package com.kerfaiyassine.team.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record TeamTransferCreateRequest(
        @NotBlank String playerId,
        @NotBlank String teamId,
        String contractId,
        @NotNull LocalDate transferDate,
        @NotNull @DecimalMin("0.00") BigDecimal transferFee,
        @NotBlank @Size(min = 3, max = 3) @Pattern(regexp = "[A-Z]{3}") String currency
) {}
