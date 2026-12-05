package com.kerfaiyassine.match.repositories;

import com.kerfaiyassine.match.entities.MatchEvent;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface MatchEventRepository extends MongoRepository<MatchEvent, String> {
    List<MatchEvent> findByMatchIdOrderBySequenceAsc(String matchId);
    List<MatchEvent> findTop100ByEventPublishedFalseOrderByOccurredAtAsc();
    long countByMatchId(String matchId);
}
