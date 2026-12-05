package com.kerfaiyassine.player.dtos;

import com.kerfaiyassine.player.enums.TeamTransferDecision;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record TeamTransferDecisionRequest(
        @NotBlank String teamId,
        @NotNull TeamTransferDecision action
) {}
