package com.kerfaiyassine.stadium.repositories;

import com.kerfaiyassine.stadium.entities.Operation;
import com.kerfaiyassine.stadium.enums.OperationStatus;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface OperationRepository extends MongoRepository<Operation, String> {
    Page<Operation> findByStadiumId(String stadiumId, Pageable pageable);

    Page<Operation> findByStadiumIdAndStatus(String stadiumId, OperationStatus status, Pageable pageable);

    boolean existsByStadiumId(String stadiumId);

    List<Operation> findByStadiumIdOrderByStartTimeAsc(String stadiumId);
}
