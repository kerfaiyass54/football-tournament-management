package com.kerfaiyassine.match.events;

import java.time.Instant;
import java.util.Map;

public record MatchEventMessage(
        String eventId,
        long sequence,
        String matchId,
        String tournamentId,
        String homeTeamId,
        String awayTeamId,
        String teamId,
        String playerId,
        String relatedPlayerId,
        String type,
        String period,
        int minute,
        int addedTime,
        String description,
        String refereeId,
        String decision,
        Instant occurredAt,
        Map<String, Object> metadata) {}
