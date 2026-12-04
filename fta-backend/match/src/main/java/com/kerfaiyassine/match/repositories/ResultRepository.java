package com.kerfaiyassine.match.repositories;
import com.kerfaiyassine.match.entities.Result;import org.springframework.data.mongodb.repository.MongoRepository;import java.util.List;
public interface ResultRepository extends MongoRepository<Result,String>{List<Result> findByTournamentIdOrderByIdAsc(String id);List<Result> findByHomeTeamIdOrAwayTeamIdOrderByIdDesc(String home,String away);}