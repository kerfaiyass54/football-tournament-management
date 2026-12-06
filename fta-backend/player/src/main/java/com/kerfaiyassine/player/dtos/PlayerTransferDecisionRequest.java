package com.kerfaiyassine.player.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record PlayerTransferDecisionRequest(@NotBlank String playerId, @NotNull Boolean accepted) {}
