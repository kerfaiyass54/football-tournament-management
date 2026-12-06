package com.kerfaiyassine.match.dtos;

import com.kerfaiyassine.match.entities.MatchStatus;
import java.time.LocalDate;
import java.time.LocalTime;

public record TournamentMatchDetailsResponse(
        String id,
        LocalDate date,
        LocalTime time,
        String homeTeamName,
        String awayTeamName,
        String stadiumName,
        String refereeName,
        String round,
        MatchStatus status) {}
