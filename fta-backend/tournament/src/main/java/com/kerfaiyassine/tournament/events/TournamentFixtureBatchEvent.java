package com.kerfaiyassine.tournament.events;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record TournamentFixtureBatchEvent(
        String eventId, String tournamentId, List<Fixture> fixtures, Instant occurredAt) {
    public record Fixture(
            String homeTeamId, String awayTeamId, String round, Integer matchNumber,
            LocalDate date, LocalTime time, String refereeId, String stadiumId) {}
}