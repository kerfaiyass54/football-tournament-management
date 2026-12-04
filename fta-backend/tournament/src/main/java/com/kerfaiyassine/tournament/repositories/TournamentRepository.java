package com.kerfaiyassine.tournament.repositories;
import com.kerfaiyassine.tournament.entities.Tournament;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
public interface TournamentRepository extends MongoRepository<Tournament,String> {
 List<Tournament> findByTeamIdsContaining(String teamId);
}
