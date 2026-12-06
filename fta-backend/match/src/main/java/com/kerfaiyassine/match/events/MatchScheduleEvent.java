package com.kerfaiyassine.match.events;

import com.kerfaiyassine.match.entities.Match;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

public record MatchScheduleEvent(
        String eventId,
        String eventType,
        String matchId,
        LocalDate date,
        LocalTime time,
        String type,
        String tournamentId,
        String homeTeamId,
        String awayTeamId,
        String refereeId,
        String stadiumId,
        String round,
        Integer matchNumber,
        String status,
        String delayReason,
        Instant occurredAt) {
    public static MatchScheduleEvent from(String eventType, Match match) {
        return new MatchScheduleEvent(
                UUID.randomUUID().toString(),
                eventType,
                match.getId(),
                match.getDate(),
                match.getTime(),
                match.getType(),
                match.getTournamentId(),
                match.getHomeTeamId(),
                match.getAwayTeamId(),
                match.getRefereeId(),
                match.getStadiumId(),
                match.getRound(),
                match.getMatchNumber(),
                match.getStatus().name(),
                match.getDelayReason(),
                Instant.now());
    }
}
