package com.kerfaiyassine.team.dto;

import java.time.Instant;
import java.util.List;

public record TeamLineupResponse(
        String teamId,
        String teamName,
        String matchId,
        String formation,
        List<PlayerLineupItem> startingPlayers,
        List<PlayerLineupItem> benchPlayers,
        Instant updatedAt) {
    public record PlayerLineupItem(String id, String name, Integer number, String position) {}
}
