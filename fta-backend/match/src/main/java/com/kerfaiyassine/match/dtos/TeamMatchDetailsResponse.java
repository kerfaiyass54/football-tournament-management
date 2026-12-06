package com.kerfaiyassine.match.dtos;

import com.kerfaiyassine.match.entities.MatchStatus;
import java.time.LocalDate;
import java.time.LocalTime;

public record TeamMatchDetailsResponse(
        String id,
        LocalDate date,
        LocalTime time,
        String homeTeamName,
        String awayTeamName,
        String tournamentName,
        String stadiumName,
        String round,
        MatchStatus status) {}
