package com.kerfaiyassine.match.repositories;
import com.kerfaiyassine.match.entities.Result;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.*;
public interface ResultRepository extends MongoRepository<Result,String>{
 List<Result> findByTournamentIdOrderByIdAsc(String tournamentId);
 List<Result> findByHomeTeamIdOrAwayTeamIdOrderByIdDesc(String homeTeamId,String awayTeamId);
 Optional<Result> findByMatchId(String matchId);
}
