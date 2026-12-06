package com.kerfaiyassine.injury.repositories;

import com.kerfaiyassine.injury.entities.InjuryOutboxMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InjuryOutboxRepository extends JpaRepository<InjuryOutboxMessage, String> {
    List<InjuryOutboxMessage> findTop50ByPublishedAtIsNullOrderByOccurredAtAsc();
}
