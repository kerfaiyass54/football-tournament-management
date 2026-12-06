package com.kerfaiyassine.team.repositories;

import com.kerfaiyassine.team.entities.TeamLineup;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface TeamLineupRepository extends MongoRepository<TeamLineup, String> {
    Optional<TeamLineup> findByTeamIdAndMatchId(String teamId, String matchId);
}
