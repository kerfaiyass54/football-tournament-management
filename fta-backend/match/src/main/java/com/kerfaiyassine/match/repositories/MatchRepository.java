package com.kerfaiyassine.match.repositories;
import com.kerfaiyassine.match.entities.Match;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
public interface MatchRepository extends MongoRepository<Match,String>{
 List<Match> findByTournamentIdOrderByDateAscTimeAsc(String tournamentId);
 List<Match> findByHomeTeamIdOrAwayTeamIdOrderByDateDesc(String homeTeamId,String awayTeamId);
 List<Match> findByHomeTeamIdOrAwayTeamIdOrderByDateAscTimeAsc(String homeTeamId,String awayTeamId);
 List<Match> findByRefereeIdOrderByDateAscTimeAsc(String refereeId);
}
