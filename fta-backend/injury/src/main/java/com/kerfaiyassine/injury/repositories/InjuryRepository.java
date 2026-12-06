package com.kerfaiyassine.injury.repositories;

import com.kerfaiyassine.injury.entities.Injury;
import com.kerfaiyassine.injury.entities.InjuryStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InjuryRepository extends JpaRepository<Injury, Long> {
    List<Injury> findByPlayerIdOrderByDateOfInjuryDesc(String playerId);
    java.util.Optional<Injury> findBySourceEventId(String sourceEventId);
    List<Injury> findByPlayerIdInAndStatusNotOrderByDateOfInjuryDesc(List<String> playerIds, InjuryStatus status);
}