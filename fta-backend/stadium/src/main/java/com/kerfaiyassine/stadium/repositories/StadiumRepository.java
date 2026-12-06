package com.kerfaiyassine.stadium.repositories;

import com.kerfaiyassine.stadium.entities.Stadium;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface StadiumRepository extends MongoRepository<Stadium, String> {
    Page<Stadium> findByCityIgnoreCase(String city, Pageable pageable);

    Page<Stadium> findByCapacityGreaterThanEqual(Integer capacity, Pageable pageable);
}
