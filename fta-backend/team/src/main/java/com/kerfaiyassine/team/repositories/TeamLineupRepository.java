package com.kerfaiyassine.team.repositories;

import com.kerfaiyassine.team.entities.TeamLineup;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface TeamLineupRepository extends MongoRepository<TeamLineup, String> {
    Optional<TeamLineup> findByTeamIdAndMatchId(String teamId, String matchId);
}
