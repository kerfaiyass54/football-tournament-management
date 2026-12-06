package com.kerfaiyassine.match.dtos;

import java.time.LocalDate;

public record RefereeTournamentSummaryResponse(
        String name, long assignedMatches, LocalDate firstMatch, LocalDate lastMatch) {}
