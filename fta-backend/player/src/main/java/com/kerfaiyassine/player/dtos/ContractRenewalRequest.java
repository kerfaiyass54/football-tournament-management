package com.kerfaiyassine.player.dtos;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record ContractRenewalRequest(
        @NotNull @Min(1) Integer durationByMonth,
        @NotNull @Min(1900) Integer yearStart
) {}
