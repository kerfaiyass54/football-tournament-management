package com.kerfaiyassine.match.repositories;

import com.kerfaiyassine.match.entities.Match;
import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface MatchRepository extends MongoRepository<Match, String> {
    Optional<Match> findBySourceEventId(String sourceEventId);
    List<Match> findByTournamentIdOrderByDateAscTimeAsc(String tournamentId);

    List<Match> findByHomeTeamIdOrAwayTeamIdOrderByDateDesc(String homeTeamId, String awayTeamId);

    List<Match> findByHomeTeamIdOrAwayTeamIdOrderByDateAscTimeAsc(String homeTeamId, String awayTeamId);

    List<Match> findByRefereeIdOrderByDateAscTimeAsc(String refereeId);
}
