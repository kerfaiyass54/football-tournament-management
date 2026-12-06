package com.kerfaiyassine.usermanagement.service;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class KeycloakReconciliationJob {
    private final UserAccountService users;

    public KeycloakReconciliationJob(UserAccountService users) {
        this.users = users;
    }

    @Scheduled(fixedDelayString = "${app.keycloak.reconciliation-delay-ms:60000}")
    public void reconcile() {
        users.reconcileFromKeycloak();
    }
}