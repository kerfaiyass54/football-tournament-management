package com.kerfaiyassine.player.dtos;

public record PlayerStatisticsResponse(
        long appearances, long goals, long assists, long minutesPlayed, double averageRating
) {}
