package com.kerfaiyassine.injury.dtos;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record InjuryEvent(
        String eventId,
        String eventType,
        Long injuryId,
        String playerId,
        LocalDate dateOfInjury,
        Integer duration,
        String injuryType,
        String status,
        BigDecimal cureCost,
        Instant occurredAt) {}
