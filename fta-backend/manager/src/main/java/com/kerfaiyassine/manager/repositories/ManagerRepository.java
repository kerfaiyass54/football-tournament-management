package com.kerfaiyassine.manager.repositories;

import com.kerfaiyassine.manager.entities.Manager;
import com.kerfaiyassine.manager.enums.ManagerStatus;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ManagerRepository extends MongoRepository<Manager, String> {
    Page<Manager> findManagersByNationality(String nationality, Pageable pageable);

    List<Manager> findManagersByStatus(ManagerStatus status);
}
