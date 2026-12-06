package com.kerfaiyassine.match.repositories;

import com.kerfaiyassine.match.entities.Participation;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ParticipationRepository extends MongoRepository<Participation, String> {
    List<Participation> findByMatchId(String id);

    List<Participation> findByPlayerIdOrderByMatchIdDesc(String id);

    List<Participation> findTop100ByEventPublishedFalseOrderByUpdatedAtAsc();
}
