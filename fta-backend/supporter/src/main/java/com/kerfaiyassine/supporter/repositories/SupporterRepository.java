package com.kerfaiyassine.supporter.repositories;

import com.kerfaiyassine.supporter.entities.Supporter;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface SupporterRepository extends MongoRepository<Supporter, String> {
    Page<Supporter> findByNationality(String nationality, Pageable pageable);

    Page<Supporter> findByLocationId(String locationId, Pageable pageable);

    Optional<Supporter> findByName(String name);

    long countByLocationId(String locationId);
}
