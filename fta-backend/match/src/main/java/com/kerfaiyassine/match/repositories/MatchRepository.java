package com.kerfaiyassine.match.repositories;
import com.kerfaiyassine.match.entities.Match;
import org.springframework.data.mongodb.repository.MongoRepository;
public interface MatchRepository extends MongoRepository<Match,String> {}