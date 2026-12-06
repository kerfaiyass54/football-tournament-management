package com.kerfaiyassine.usermanagement.repository;

import com.kerfaiyassine.usermanagement.model.UserEventOutbox;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserEventOutboxRepository extends JpaRepository<UserEventOutbox,UUID> {
    List<UserEventOutbox> findTop100ByPublishedAtIsNullOrderByCreatedAtAsc();
}