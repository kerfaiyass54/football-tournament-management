package com.kerfaiyassine.train.repositories;

import com.kerfaiyassine.train.entities.Field;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface FieldRepository extends MongoRepository<Field, String> {
    List<Field> findByCityIgnoreCase(String city);
}
