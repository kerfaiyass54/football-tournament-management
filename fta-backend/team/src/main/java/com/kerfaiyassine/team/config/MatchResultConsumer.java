package com.kerfaiyassine.team.config;

import java.time.Instant;
import lombok.RequiredArgsConstructor;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.*;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class MatchResultConsumer {
    private final MongoTemplate mongo;

    public record MatchResultEvent(
            String resultId,
            String tournamentId,
            String matchId,
            String homeTeamId,
            String awayTeamId,
            int homeGoals,
            int awayGoals,
            String winnerTeamId) {}

    @KafkaListener(topics = "match.result.recorded", groupId = "team-match-results")
    public void consume(MatchResultEvent event) {
        Query existing = Query.query(Criteria.where("_id").is(event.resultId()));
        if (mongo.exists(existing, "team_match_results")) return;
        mongo.save(
                new TeamMatchResult(
                        event.resultId(),
                        event.tournamentId(),
                        event.matchId(),
                        event.homeTeamId(),
                        event.awayTeamId(),
                        event.homeGoals(),
                        event.awayGoals(),
                        event.winnerTeamId(),
                        Instant.now()),
                "team_match_results");
    }

    public record TeamMatchResult(
            String id,
            String tournamentId,
            String matchId,
            String homeTeamId,
            String awayTeamId,
            int homeGoals,
            int awayGoals,
            String winnerTeamId,
            Instant recordedAt) {}
}
