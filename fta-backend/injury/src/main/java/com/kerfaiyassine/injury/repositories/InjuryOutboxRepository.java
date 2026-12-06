package com.kerfaiyassine.injury.repositories;

import com.kerfaiyassine.injury.entities.InjuryOutboxMessage;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InjuryOutboxRepository extends JpaRepository<InjuryOutboxMessage, String> {
    List<InjuryOutboxMessage> findTop50ByPublishedAtIsNullOrderByOccurredAtAsc();
}
