package com.kerfaiyassine.supporter.repositories;
import com.kerfaiyassine.supporter.entities.Location;
import com.kerfaiyassine.supporter.enums.Continent;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;
public interface LocationRepository extends MongoRepository<Location,String> {
 Optional<Location> findByCity(String city);
 void deleteByCity(String city);
 Page<Location> findByContinent(Continent continent, Pageable pageable);
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface LocationRepository extends MongoRepository<Location, String> {
    Optional<Location> findByCity(String city);
}
