package com.kerfaiyassine.match.dtos;

import com.kerfaiyassine.match.entities.MatchStatus;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record RefereeMatchDetailsResponse(
        String id,
        LocalDate date,
        LocalTime time,
        String homeTeamId,
        String homeTeamName,
        List<RefereePlayerOption> homePlayers,
        String awayTeamId,
        String awayTeamName,
        List<RefereePlayerOption> awayPlayers,
        String tournamentId,
        String tournamentName,
        String stadiumName,
        String round,
        Integer matchNumber,
        Integer homeGoals,
        Integer awayGoals,
        MatchStatus status) {}
