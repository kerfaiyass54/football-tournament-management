package com.kerfaiyassine.usermanagement.repository;

import com.kerfaiyassine.usermanagement.model.UserAccount;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserAccountRepository extends JpaRepository<UserAccount,Long> {
    Optional<UserAccount> findByKeycloakId(String keycloakId);\n    Optional<UserAccount> findByActorTypeAndActorReferenceId(String actorType, String actorReferenceId);
}