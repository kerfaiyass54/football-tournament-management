package com.kerfaiyassine.match.repositories;

import com.kerfaiyassine.match.entities.MatchEvent;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface MatchEventRepository extends MongoRepository<MatchEvent, String> {
    List<MatchEvent> findByMatchIdOrderBySequenceAsc(String matchId);

    long countByMatchId(String matchId);

    List<MatchEvent> findTop100ByEventPublishedFalseOrderByOccurredAtAsc();
}
