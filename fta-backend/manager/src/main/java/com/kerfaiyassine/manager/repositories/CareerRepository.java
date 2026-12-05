package com.kerfaiyassine.manager.repositories;

import com.kerfaiyassine.manager.entities.Career;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface CareerRepository extends MongoRepository<Career, String> {
    List<Career> findByManagerIdOrderByYearStartDesc(String managerId);
    List<Career> findByTeamIdOrderByYearStartDesc(String teamId);
    Optional<Career> findByIdAndManagerId(String id, String managerId);
}
