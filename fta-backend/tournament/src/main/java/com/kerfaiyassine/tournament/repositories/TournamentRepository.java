package com.kerfaiyassine.tournament.repositories;

import com.kerfaiyassine.tournament.entities.Tournament;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface TournamentRepository extends MongoRepository<Tournament, String> {
    List<Tournament> findByTeamIdsContaining(String teamId);
}
