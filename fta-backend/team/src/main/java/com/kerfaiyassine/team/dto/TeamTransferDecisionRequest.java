package com.kerfaiyassine.team.dto;

import jakarta.validation.constraints.NotBlank;

public record TeamTransferDecisionRequest(@NotBlank String action) {}
