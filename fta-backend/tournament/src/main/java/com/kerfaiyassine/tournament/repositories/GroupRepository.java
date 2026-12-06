package com.kerfaiyassine.tournament.repositories;

import com.kerfaiyassine.tournament.entities.Group;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface GroupRepository extends MongoRepository<Group, String> {}
