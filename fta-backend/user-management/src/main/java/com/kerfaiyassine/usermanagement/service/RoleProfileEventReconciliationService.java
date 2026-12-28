package com.kerfaiyassine.usermanagement.service;

import com.kerfaiyassine.usermanagement.model.PendingRoleProfileEvent;
import com.kerfaiyassine.usermanagement.repository.PendingRoleProfileEventRepository;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class RoleProfileEventReconciliationService {
    private static final Logger log = LoggerFactory.getLogger(RoleProfileEventReconciliationService.class);
    private final PendingRoleProfileEventRepository pending;
    private final UserAccountService users;

    public RoleProfileEventReconciliationService(
            PendingRoleProfileEventRepository pending, UserAccountService users) {
        this.pending = pending;
        this.users = users;
    }

    @Transactional
    public void accept(
            String eventId, String sourceService, String actorReferenceId,
            String name, String role, String payload) {
        try {
            users.synchronizeRoleServiceProfile(sourceService, actorReferenceId, name, role);
        } catch (java.util.NoSuchElementException missingIdentity) {
            if (pending.findByEventId(eventId).isEmpty()) {
                PendingRoleProfileEvent row = new PendingRoleProfileEvent();
                row.setEventId(eventId);
                row.setSourceService(sourceService);
                row.setActorReferenceId(actorReferenceId);
                row.setName(name);
                row.setRole(role);
                row.setPayload(payload);
                row.setLastError(missingIdentity.getMessage());
                pending.save(row);
            }
            log.warn("Deferred role profile event {} until identity is provisioned: {}",
                    eventId, missingIdentity.getMessage());
        }
    }

    @Scheduled(fixedDelayString = "${app.kafka.pending-profile-retry-ms:30000}")
    @Transactional
    public void retryPending() {
        for (PendingRoleProfileEvent row : pending.findTop100ByProcessedAtIsNullOrderByReceivedAtAsc()) {
            try {
                users.synchronizeRoleServiceProfile(
                        row.getSourceService(), row.getActorReferenceId(), row.getName(), row.getRole());
                row.setProcessedAt(Instant.now());
                row.setLastError(null);
                pending.save(row);
                log.info("Successfully reconciled deferred role profile event {}", row.getEventId());
            } catch (java.util.NoSuchElementException stillMissing) {
                row.setAttempts(row.getAttempts() + 1);
                row.setLastError(stillMissing.getMessage());
                pending.save(row);
            }
        }
    }
}
