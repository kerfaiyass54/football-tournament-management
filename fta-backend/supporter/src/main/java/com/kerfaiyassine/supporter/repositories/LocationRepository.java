package com.kerfaiyassine.supporter.repositories;

import com.kerfaiyassine.supporter.entities.Location;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface LocationRepository extends MongoRepository<Location, String> {
    Optional<Location> findByCity(String city);
}
