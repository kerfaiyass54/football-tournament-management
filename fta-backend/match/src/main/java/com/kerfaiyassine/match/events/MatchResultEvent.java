package com.kerfaiyassine.match.events;

public record MatchResultEvent(
        String resultId,
        String tournamentId,
        String matchId,
        String homeTeamId,
        String awayTeamId,
        int homeGoals,
        int awayGoals,
        String winnerTeamId) {}
