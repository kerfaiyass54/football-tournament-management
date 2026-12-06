package com.kerfaiyassine.match.services;

import com.kerfaiyassine.match.entities.*;
import com.kerfaiyassine.match.events.MatchResultEvent;
import com.kerfaiyassine.match.repositories.ParticipationRepository;
import com.kerfaiyassine.match.repositories.ResultRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ResultService {
    private final ResultRepository results;
    private final ParticipationRepository participations;
    private final MongoTemplate mongoTemplate;

    @Qualifier("resultKafkaTemplate")
    private final KafkaTemplate<String, MatchResultEvent> kafka;

    public Result save(Result result) {
        Match match = mongoTemplate.findById(result.getMatchId(), Match.class);
        if (match == null) {
            throw new IllegalArgumentException("Match not found: " + result.getMatchId());
        }
        if (!match.getHomeTeamId().equals(result.getHomeTeamId())
                || !match.getAwayTeamId().equals(result.getAwayTeamId())
                || !match.getTournamentId().equals(result.getTournamentId())) {
            throw new IllegalArgumentException("Result teams and tournament must match the scheduled match");
        }
        if (result.getHomeGoals() == null
                || result.getAwayGoals() == null
                || result.getHomeGoals() < 0
                || result.getAwayGoals() < 0) {
            throw new IllegalArgumentException("Goals must be non-negative");
        }
        if (match.getStatus() != MatchStatus.IN_PROGRESS && match.getStatus() != MatchStatus.COMPLETED) {
            throw new IllegalStateException("A result can only be saved for a match in progress");
        }
        if (results.findByMatchId(result.getMatchId()).isPresent()) {
            throw new IllegalStateException("A final result already exists for this match");
        }

        result.setId(null);
        result.setWinnerTeamId(
                result.getHomeGoals().equals(result.getAwayGoals())
                        ? null
                        : (result.getHomeGoals() > result.getAwayGoals()
                                ? result.getHomeTeamId()
                                : result.getAwayTeamId()));

        Result saved = results.save(result);
        mongoTemplate.updateFirst(
                Query.query(Criteria.where("_id").is(match.getId())),
                new Update().set("resultId", saved.getId()).set("status", MatchStatus.COMPLETED),
                Match.class);

        MatchResultEvent event = new MatchResultEvent(
                saved.getId(),
                saved.getTournamentId(),
                saved.getMatchId(),
                saved.getHomeTeamId(),
                saved.getAwayTeamId(),
                saved.getHomeGoals(),
                saved.getAwayGoals(),
                saved.getWinnerTeamId());
        kafka.send("match.result.recorded", saved.getTournamentId(), event);
        return saved;
    }


    public Result findForTeam(String teamId, String resultId) {
        if (teamId == null || teamId.isBlank() || resultId == null || resultId.isBlank()) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.BAD_REQUEST, "teamId and resultId are required");
        }
        Query query = Query.query(Criteria.where("_id").is(resultId));
        query.addCriteria(new Criteria().orOperator(
                Criteria.where("homeTeamId").is(teamId),
                Criteria.where("awayTeamId").is(teamId)));
        Result result = mongoTemplate.findOne(query, Result.class);
        if (result == null) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.NOT_FOUND, "Completed result not found for this team");
        }
        return result;
    }

    public List<Result> tournament(String id) {
        return results.findByTournamentIdOrderByIdAsc(id);
    }

    public List<Result> team(String id) {
        return results.findByHomeTeamIdOrAwayTeamIdOrderByIdDesc(id, id);
    }

    public List<Participation> addAll(List<Participation> records) {
        if (records == null || records.isEmpty())
            throw new IllegalArgumentException("At least one participation is required");
        return participations.saveAll(records);
    }

    public Participation add(Participation participation) {
        if (participation.getMatchId() == null || participation.getPlayerId() == null) {
            throw new IllegalArgumentException("matchId and playerId are required");
        }
        return participations.save(participation);
    }

    public List<Participation> matchPlayers(String id) {
        return participations.findByMatchId(id);
    }

    public List<Participation> playerStats(String id) {
        return participations.findByPlayerIdOrderByMatchIdDesc(id);
    }
}
