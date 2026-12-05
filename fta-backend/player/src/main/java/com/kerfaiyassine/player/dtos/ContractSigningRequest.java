package com.kerfaiyassine.player.dtos;

import com.kerfaiyassine.player.enums.ContractType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record ContractSigningRequest(
        @NotNull @Min(1) Integer durationByMonth,
        @NotNull @Min(1900) Integer yearStart,
        @NotNull Boolean renewable,
        @NotNull ContractType contractType,
        @NotNull @DecimalMin("5.00") Double price,
        @NotNull @DecimalMin("800000.00") Double salary,
        @NotNull String teamId
) {}
