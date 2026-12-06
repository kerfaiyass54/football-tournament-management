package com.kerfaiyassine.tournament.repositories;

import com.kerfaiyassine.tournament.entities.GroupInclude;
import java.util.*;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface GroupIncludeRepository extends MongoRepository<GroupInclude, String> {
    Optional<GroupInclude> findByTeamIdAndGroupIdIn(String teamId, List<String> groupIds);

    List<GroupInclude> findByGroupIdIn(List<String> groupIds);
}
