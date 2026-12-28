package com.kerfaiyassine.usermanagement.repository;

import com.kerfaiyassine.usermanagement.model.PendingRoleProfileEvent;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PendingRoleProfileEventRepository extends JpaRepository<PendingRoleProfileEvent, Long> {
    Optional<PendingRoleProfileEvent> findByEventId(String eventId);
    List<PendingRoleProfileEvent> findTop100ByProcessedAtIsNullOrderByReceivedAtAsc();
}
