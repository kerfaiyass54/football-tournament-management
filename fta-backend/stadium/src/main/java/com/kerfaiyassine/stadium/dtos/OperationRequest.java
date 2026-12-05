package com.kerfaiyassine.stadium.dtos;

import com.kerfaiyassine.stadium.enums.OperationType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;

public record OperationRequest(
        @NotBlank String name,
        String description,
        @NotNull OperationType type,
        @NotNull Instant startTime,
        @NotNull Instant endTime
) {}
