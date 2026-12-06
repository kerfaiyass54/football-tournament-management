package com.kerfaiyassine.team.dto;

import java.math.BigDecimal;

/** Statistics prepared for display without exposing relationship identifiers. */
public record TeamDetailsStatisticsDTO(
        int players,
        int managers,
        int contracts,
        int transfers,
        int careers,
        String stadiumName,
        Integer ranking,
        BigDecimal budget) {}
