package com.kerfaiyassine.train.repositories;

import com.kerfaiyassine.train.entities.Training;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface TrainingRepository extends MongoRepository<Training, String> {
    List<Training> findByFieldIdOrderByDateDesc(String fieldId);

    List<Training> findByTeamIdOrderByDateDesc(String teamId);
}
