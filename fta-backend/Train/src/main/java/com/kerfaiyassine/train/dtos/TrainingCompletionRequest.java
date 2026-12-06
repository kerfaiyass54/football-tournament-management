package com.kerfaiyassine.train.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record TrainingCompletionRequest(
        String playerId,
        @Size(max = 100) String injuryType,
        @Positive Integer injuryDuration) {
    public boolean containsInjury() {
        return playerId != null || injuryType != null || injuryDuration != null;
    }
}