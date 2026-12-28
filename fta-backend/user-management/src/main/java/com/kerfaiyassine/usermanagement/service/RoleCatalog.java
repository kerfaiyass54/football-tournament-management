package com.kerfaiyassine.usermanagement.service;

import java.util.Collection;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.TreeSet;

public final class RoleCatalog {
    private static final Set<String> ROLES = Set.of(
            "ADMIN", "BUILDER", "MANAGER", "ORGANIZER",
            "PLAYER", "REFEREE", "SUPPORTER", "TEAM");

    private RoleCatalog() {}

    public static boolean isApplicationRole(String value) {
        return value != null && ROLES.contains(value.trim().toUpperCase(Locale.ROOT));
    }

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
                if (isApplicationRole(value)) roles.add(value.trim().toUpperCase(Locale.ROOT));
            }
        }
        if (isApplicationRole(actorType)) roles.add(actorType.trim().toUpperCase(Locale.ROOT));
        return List.copyOf(roles);
    }
}
