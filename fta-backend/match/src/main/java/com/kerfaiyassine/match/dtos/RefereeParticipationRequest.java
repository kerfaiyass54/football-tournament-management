package com.kerfaiyassine.match.dtos;

import jakarta.validation.constraints.*;
import java.util.List;

public record RefereeParticipationRequest(
        @NotBlank String refereeId,
        @NotBlank String playerId,
        @NotNull @Min(0) @Max(150) Integer minutesPlayed,
        @NotNull @DecimalMin("0.0") @DecimalMax("10.0") Double rating,
        List<String> cards,
        @NotNull @Min(0) Integer goals,
        @NotNull @Min(0) Integer assists) {}
