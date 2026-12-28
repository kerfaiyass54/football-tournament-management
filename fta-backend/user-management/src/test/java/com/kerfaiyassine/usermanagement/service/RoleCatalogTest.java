package com.kerfaiyassine.usermanagement.service;

import static org.junit.jupiter.api.Assertions.*;
import java.util.List;
import org.junit.jupiter.api.Test;

class RoleCatalogTest {
    @Test
    void acceptsEveryConfiguredApplicationRole() {
        assertEquals(
                List.of("ADMIN", "BUILDER", "MANAGER", "ORGANIZER", "PLAYER", "REFEREE", "SUPPORTER", "TEAM"),
                RoleCatalog.requestedRoles(
                        List.of("team", "PLAYER", "BUILDER", "MANAGER", "ORGANIZER", "REFEREE", "SUPPORTER", "ADMIN"),
                        null));
    }

    @Test
    void alwaysIncludesTheActorRole() {
        assertEquals(List.of("PLAYER", "TEAM"),
                RoleCatalog.requestedRoles(List.of("TEAM"), "player"));
    }

    @Test
    void rejectsUnknownRolesInsteadOfCreatingUnmappedKeycloakRoles() {
        assertThrows(IllegalArgumentException.class,
                () -> RoleCatalog.requestedRoles(List.of("SUPERUSER"), "PLAYER"));
    }
}
