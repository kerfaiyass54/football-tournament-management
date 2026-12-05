package com.kerfaiyassine.team.dto;

import java.time.LocalDate;

public record TeamTrainingSessionDTO(
        String id,
        LocalDate date,
        Integer duration,
        String exerciseType,
        String teamId,
        String fieldId
) {}
