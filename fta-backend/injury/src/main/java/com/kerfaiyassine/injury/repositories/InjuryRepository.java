package com.kerfaiyassine.injury.repositories;

import com.kerfaiyassine.injury.entities.Injury;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InjuryRepository extends JpaRepository<Injury, Long> {
    List<Injury> findByPlayerIdOrderByDateOfInjuryDesc(String playerId);
}
