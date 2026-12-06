package com.kerfaiyassine.injury.repositories;

import com.kerfaiyassine.injury.entities.Injury;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InjuryRepository extends JpaRepository<Injury, Long> {
    List<Injury> findByPlayerIdOrderByDateOfInjuryDesc(String playerId);
}
