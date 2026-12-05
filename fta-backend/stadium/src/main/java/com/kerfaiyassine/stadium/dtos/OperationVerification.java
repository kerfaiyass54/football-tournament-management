package com.kerfaiyassine.stadium.dtos;

import java.util.List;

public record OperationVerification(
        String stadiumId,
        long totalOperations,
        long planned,
        long inProgress,
        long completed,
        long cancelled,
        List<String> overlappingOperationIds,
        boolean readyForUse,
        String message
) {}
