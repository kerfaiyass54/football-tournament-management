package com.kerfaiyassine.team.dto;

import com.kerfaiyassine.team.enums.TeamStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** Presentation-only team details: related entities are represented by names. */
public record TeamDetailsTeamDTO(
        String id,
        String name,
        String city,
        Integer ranking,
        LocalDate creationDate,
        String color1,
        String color2,
        TeamStatus status,
        Integer establishYear,
        BigDecimal budget,
        String stadiumName,
        List<String> playerNames,
        List<String> managerNames) {}
