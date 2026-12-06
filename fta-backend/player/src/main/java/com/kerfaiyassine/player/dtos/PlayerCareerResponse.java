package com.kerfaiyassine.player.dtos;

import java.util.List;

public record PlayerCareerResponse(
        String playerName, String teamName, PlayerStatisticsResponse statistics, List<CareerMatch> matches) {
    public record CareerMatch(
            String id,
            String date,
            String time,
            String opponentName,
            String tournamentName,
            Integer minutesPlayed,
            Double rating,
            Integer goals,
            Integer assists) {}
}
