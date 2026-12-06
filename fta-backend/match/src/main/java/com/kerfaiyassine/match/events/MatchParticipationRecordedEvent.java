package com.kerfaiyassine.match.events;

import java.time.Instant;
import java.util.List;

public record MatchParticipationRecordedEvent(
        String eventId,
        int schemaVersion,
        String matchId,
        String playerId,
        String teamId,
        String refereeId,
        Integer minutesPlayed,
        Double rating,
        Integer goals,
        Integer assists,
        List<String> cards,
        Instant recordedAt) {}
