package com.kerfaiyassine.train.repositories;

import com.kerfaiyassine.train.entities.Field;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface FieldRepository extends MongoRepository<Field, String> {
    List<Field> findByCityIgnoreCase(String city);
}
