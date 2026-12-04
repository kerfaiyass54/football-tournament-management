package com.kerfaiyassine.team.dto;

import java.math.BigDecimal;

public record TeamStatistics(
        String teamId,
        int players,
        int managers,
        int contracts,
        int transfers,
        int careers,
        String stadiumId,
        Integer ranking,
        BigDecimal budget
) {}
