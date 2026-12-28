package com.kerfaiyassine.usermanagement.service;

import java.util.Collection;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.TreeSet;

/**
 * Canonical application roles shared by Keycloak, user management and the
 * identity projection events consumed by domain services.
 */
public final class RoleCatalog {
    private static final Set<String> ROLES = Set.of(
            "ADMIN", "BUILDER", "MANAGER", "ORGANIZER",
            "PLAYER", "REFEREE", "SUPPORTER", "TEAM");

    private RoleCatalog() {}

    public static String requireRole(String value) {
        String role = value == null ? "" : value.trim().toUpperCase(Locale.ROOT);
        if (!ROLES.contains(role)) {
            throw new IllegalArgumentException("Unsupported application role: " + value);
        }
        return role;
    }

    public static List<String> requestedRoles(Collection<String> values, String actorType) {
        TreeSet<String> roles = new TreeSet<>();
        if (values != null) {
            for (String value : values) roles.add(requireRole(value));
        }
        if (actorType != null && !actorType.isBlank()) roles.add(requireRole(actorType));
        if (roles.isEmpty()) throw new IllegalArgumentException("At least one application role is required");
        return List.copyOf(roles);
    }

    public static List<String> projectedRoles(Collection<String> values, String actorType) {
        TreeSet<String> roles = new TreeSet<>();
        if (values != null) {
            for (String value : values) {
                if (value == null) continue;
                String candidate = value.trim().toUpperCase(Locale.ROOT);
                if (ROLES.contains(candidate)) roles.add(candidate);
            }
        }
        if (actorType != null && !actorType.isBlank()) {
            String actorRole = actorType.trim().toUpperCase(Locale.ROOT);
            if (ROLES.contains(actorRole)) roles.add(actorRole);
        }
        return List.copyOf(roles);
    }
}
