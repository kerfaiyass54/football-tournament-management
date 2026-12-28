package com.kerfaiyassine.usermanagement.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kerfaiyassine.usermanagement.api.UserAccountRequest;
import com.kerfaiyassine.usermanagement.api.UserAccountUpdateRequest;
import com.kerfaiyassine.usermanagement.model.UserAccount;
import com.kerfaiyassine.usermanagement.model.UserEventOutbox;
import com.kerfaiyassine.usermanagement.repository.UserAccountRepository;
import com.kerfaiyassine.usermanagement.repository.UserEventOutboxRepository;
import java.time.Instant;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserAccountService {
    private final UserAccountRepository users;
    private final UserEventOutboxRepository outbox;
    private final KeycloakAdminClient keycloak;
    private final ObjectMapper mapper;

    public UserAccountService(
            UserAccountRepository users,
            UserEventOutboxRepository outbox,
            KeycloakAdminClient keycloak,
            ObjectMapper mapper) {
        this.users = users;
        this.outbox = outbox;
        this.keycloak = keycloak;
        this.mapper = mapper;
    }


    /**
     * Reconciles a role-service profile against both identity stores.
     * The role service is not allowed to provision credentials; an identity must
     * already exist in either User Management or Keycloak.
     */
    @Transactional
    public void synchronizeRoleServiceProfile(
            String sourceService, String actorReferenceId, String name, String requestedRole) {
        String role = RoleCatalog.requireRole(requestedRole);
        String expectedSource = role.toLowerCase(Locale.ROOT);
        if (!expectedSource.equals(sourceService == null ? "" : sourceService.trim().toLowerCase(Locale.ROOT))) {
            throw new IllegalArgumentException("Role does not match the publishing service");
        }
        if (actorReferenceId == null || actorReferenceId.isBlank() || name == null || name.isBlank()) {
            throw new IllegalArgumentException("actorReferenceId and name are required");
        }

        Optional<Map<String, Object>> keycloakMatch =
                keycloak.findUserByActorReference(role, actorReferenceId);
        UserAccount user = users.findByActorTypeAndActorReferenceId(role, actorReferenceId).orElse(null);

        if (user == null) {
            Map<String, Object> remote = keycloakMatch.orElseThrow(() ->
                    new NoSuchElementException("Identity is absent from both User Management DB and Keycloak for "
                            + role + ":" + actorReferenceId));
            user = new UserAccount();
            applyRemoteRepresentation(user, remote, keycloak.realmRoles(Objects.toString(remote.get("id"))));
            user = users.saveAndFlush(user);
        } else {
            Optional<Map<String, Object>> remoteMatch = keycloakMatch.isPresent()
                    ? keycloakMatch
                    : keycloak.findUserById(user.getKeycloakId());
            if (remoteMatch.isEmpty()) {
                Map<String, Object> replacement = new LinkedHashMap<>();
                replacement.put("username", user.getUsername());
                replacement.put("email", user.getEmail());
                replacement.put("firstName", user.getFirstName());
                replacement.put("lastName", user.getLastName());
                replacement.put("enabled", false);
                replacement.put("emailVerified", user.isEmailVerified());
                replacement.put("attributes", Map.of(
                        "actorType", List.of(role),
                        "actorReferenceId", List.of(actorReferenceId)));
                String replacementId = keycloak.createUser(replacement);
                user.setKeycloakId(replacementId);
                keycloak.replaceRealmRoles(replacementId, readRoles(user));
                // A recreated identity is disabled until its credentials are reset safely.
                user.setEnabled(false);
            } else {
                Map<String, Object> remote = remoteMatch.get();
                String remoteId = Objects.toString(remote.get("id"), "");
                if (remoteId.isBlank()) throw new IllegalStateException("Keycloak returned a user without an ID");
                user.setKeycloakId(remoteId);
                setIfDifferent(user.getUsername(), Objects.toString(remote.get("username"), null), user::setUsername);
                setIfDifferent(user.getEmail(), Objects.toString(remote.get("email"), null), user::setEmail);
                boolean remoteEnabled = Boolean.TRUE.equals(remote.get("enabled"));
                if (user.isEnabled() != remoteEnabled) user.setEnabled(remoteEnabled);
                boolean remoteEmailVerified = Boolean.TRUE.equals(remote.get("emailVerified"));
                if (user.isEmailVerified() != remoteEmailVerified) user.setEmailVerified(remoteEmailVerified);
                List<String> remoteRoles = RoleCatalog.requestedRoles(
                        keycloak.realmRoles(remoteId), role);
                user.setRoles(writeRoles(remoteRoles));
            }
        }

        String normalizedName = name.trim().replaceAll("\\s+", " ");
        int separator = normalizedName.indexOf(' ');
        String firstName = separator < 0 ? normalizedName : normalizedName.substring(0, separator);
        String lastName = separator < 0 ? "" : normalizedName.substring(separator + 1);
        List<String> roles = RoleCatalog.requestedRoles(readRoles(user), role);

        Optional<Map<String, Object>> currentRemote = keycloak.findUserById(user.getKeycloakId());
        if (currentRemote.isEmpty()) {
            throw new IllegalStateException("Keycloak identity could not be verified after reconciliation");
        }
        Map<String, Object> representation = currentRemote.get();
        representation.put("firstName", firstName);
        representation.put("lastName", lastName);
        Map<String, Object> attributes = representation.get("attributes") instanceof Map<?, ?> existing
                ? new LinkedHashMap<>((Map<String, Object>) existing)
                : new LinkedHashMap<>();
        attributes.put("actorType", List.of(role));
        attributes.put("actorReferenceId", List.of(actorReferenceId));
        representation.put("attributes", attributes);
        keycloak.updateUser(user.getKeycloakId(), representation);
        keycloak.replaceRealmRoles(user.getKeycloakId(), roles);

        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setActorType(role);
        user.setActorReferenceId(actorReferenceId);
        user.setRoles(writeRoles(roles));
        // A confirmed identity in Keycloak is no longer treated as a deleted projection.
        user.setDeletedAt(null);
        saveAndPublish(user, "USER_PROFILE_RECONCILED_FROM_" + role);
    }

    @Transactional
    public UserAccount create(UserAccountRequest request) {
        String actorType = RoleCatalog.requireRole(request.actorType());
        List<String> roles = RoleCatalog.requestedRoles(request.roles(), actorType);
        Map<String, Object> representation = new LinkedHashMap<>();
        representation.put("username", request.username());
        representation.put("email", request.email());
        representation.put("firstName", request.firstName());
        representation.put("lastName", request.lastName());
        representation.put("enabled", true);
        representation.put("emailVerified", false);
        representation.put("credentials", List.of(Map.of(
                "type", "password",
                "value", request.temporaryPassword(),
                "temporary", true)));
        representation.put("attributes", Map.of(
                "actorType", List.of(actorType),
                "actorReferenceId", List.of(request.actorReferenceId())));

        String keycloakId = keycloak.createUser(representation);
        try {
            keycloak.replaceRealmRoles(keycloakId, roles);
            UserAccount user = new UserAccount();
            user.setKeycloakId(keycloakId);
            user.setUsername(request.username());
            user.setEmail(request.email());
            user.setFirstName(request.firstName());
            user.setLastName(request.lastName());
            user.setActorType(actorType);
            user.setActorReferenceId(request.actorReferenceId());
            user.setRoles(mapper.writeValueAsString(roles));
            user = users.saveAndFlush(user);
            enqueueEvent(user, "USER_CREATED");
            return user;
        } catch (Exception failure) {
            keycloak.deleteUser(keycloakId);
            throw new IllegalStateException("Account creation failed; the Keycloak account was rolled back", failure);
        }
    }

    @Transactional
    public UserAccount update(String keycloakId, UserAccountUpdateRequest request) {
        UserAccount user = activeUser(keycloakId);
        String actorType = RoleCatalog.requireRole(request.actorType());
        List<String> roles = RoleCatalog.requestedRoles(readRoles(user), actorType);
        Map<String, Object> representation = keycloak.getUser(keycloakId);
        representation.put("username", request.username());
        representation.put("email", request.email());
        representation.put("firstName", request.firstName());
        representation.put("lastName", request.lastName());
        Map<String, Object> attributes = representation.get("attributes") instanceof Map<?, ?> existing
                ? new LinkedHashMap<>((Map<String, Object>) existing)
                : new LinkedHashMap<>();
        attributes.put("actorType", List.of(actorType));
        attributes.put("actorReferenceId", List.of(request.actorReferenceId()));
        representation.put("attributes", attributes);
        keycloak.updateUser(keycloakId, representation);
        keycloak.replaceRealmRoles(keycloakId, roles);

        user.setUsername(request.username());
        user.setEmail(request.email());
        user.setFirstName(request.firstName());
        user.setLastName(request.lastName());
        user.setActorType(actorType);
        user.setActorReferenceId(request.actorReferenceId());
        user.setRoles(writeRoles(roles));
        return saveAndPublish(user, "USER_UPDATED");
    }

    @Transactional
    public UserAccount setEnabled(String keycloakId, boolean enabled) {
        UserAccount user = activeUser(keycloakId);
        keycloak.setEnabled(keycloakId, enabled);
        user.setEnabled(enabled);
        return saveAndPublish(user, enabled ? "USER_ENABLED" : "USER_DISABLED");
    }

    @Transactional
    public UserAccount setRoles(String keycloakId, List<String> requestedRoles) {
        UserAccount user = activeUser(keycloakId);
        List<String> roles = RoleCatalog.requestedRoles(requestedRoles, user.getActorType());
        keycloak.replaceRealmRoles(keycloakId, roles);
        user.setRoles(writeRoles(roles));
        return saveAndPublish(user, "USER_ROLES_UPDATED");
    }

    @Transactional
    public void delete(String keycloakId) {
        UserAccount user = activeUser(keycloakId);
        keycloak.deleteUser(keycloakId);
        user.setEnabled(false);
        user.setDeletedAt(Instant.now());
        saveAndPublish(user, "USER_DELETED");
    }

    @Transactional(readOnly = true)
    public List<UserAccount> all() {
        return users.findAll().stream().filter(user -> user.getDeletedAt() == null).toList();
    }

    @Transactional
    public void reconcileFromKeycloak() {
        List<Map<String, Object>> remoteUsers = keycloak.listUsers();
        Set<String> seen = new HashSet<>();
        for (Map<String, Object> remote : remoteUsers) {
            String id = Objects.toString(remote.get("id"), "");
            String remoteUsername = Objects.toString(remote.get("username"), "");
            if (id.isBlank() || remoteUsername.startsWith("service-account-")) continue;
            seen.add(id);
            UserAccount user = users.findByKeycloakId(id).orElseGet(UserAccount::new);
            boolean created = user.getId() == null;
            boolean changed = applyRemoteRepresentation(user, remote, keycloak.realmRoles(id));
            if (created || changed) {
                user = users.saveAndFlush(user);
                enqueueEvent(user, created ? "USER_IMPORTED" : "USER_RECONCILED");
            }
        }
        for (UserAccount local : users.findAll()) {
            if (!seen.contains(local.getKeycloakId()) && local.getDeletedAt() == null) {
                local.setEnabled(false);
                local.setDeletedAt(Instant.now());
                saveAndPublish(local, "USER_DELETED");
            }
        }
    }

    private boolean applyRemoteRepresentation(UserAccount user, Map<String, Object> remote, List<String> roles) {
        boolean changed = false;
        changed |= setIfDifferent(user.getUsername(), Objects.toString(remote.get("username"), null), user::setUsername);
        changed |= setIfDifferent(user.getEmail(), Objects.toString(remote.get("email"), null), user::setEmail);
        changed |= setIfDifferent(user.getFirstName(), Objects.toString(remote.get("firstName"), null), user::setFirstName);
        changed |= setIfDifferent(user.getLastName(), Objects.toString(remote.get("lastName"), null), user::setLastName);
        boolean enabled = Boolean.TRUE.equals(remote.get("enabled"));
        if (user.isEnabled() != enabled) { user.setEnabled(enabled); changed = true; }
        boolean verified = Boolean.TRUE.equals(remote.get("emailVerified"));
        if (user.isEmailVerified() != verified) { user.setEmailVerified(verified); changed = true; }
        Map<?, ?> attributes = remote.get("attributes") instanceof Map<?, ?> map ? map : Map.of();
        String actorType = attribute(attributes, "actorType");
        String actorReferenceId = attribute(attributes, "actorReferenceId");
        changed |= setIfDifferent(user.getActorType(), actorType, user::setActorType);
        changed |= setIfDifferent(user.getActorReferenceId(), actorReferenceId, user::setActorReferenceId);
        String serializedRoles = writeRoles(RoleCatalog.projectedRoles(roles, actorType));
        if (!Objects.equals(user.getRoles(), serializedRoles)) { user.setRoles(serializedRoles); changed = true; }
        if (user.getDeletedAt() != null) { user.setDeletedAt(null); changed = true; }
        if (changed) user.setVersion(user.getVersion() + 1);
        user.setKeycloakId(Objects.toString(remote.get("id")));
        if (user.getCreatedAt() == null) user.setCreatedAt(Instant.now());
        if (user.getUpdatedAt() == null) user.setUpdatedAt(Instant.now());
        return changed;
    }

    private boolean setIfDifferent(String current, String next, java.util.function.Consumer<String> setter) {
        if (!Objects.equals(current, next)) { setter.accept(next); return true; }
        return false;
    }

    private String attribute(Map<?, ?> attributes, String name) {
        Object value = attributes.get(name);
        if (value instanceof Collection<?> values) return values.stream().findFirst().map(Object::toString).orElse(null);
        return value == null ? null : value.toString();
    }

    private List<String> readRoles(UserAccount user) {
        try {
            return mapper.readValue(user.getRoles(), new TypeReference<List<String>>() {});
        } catch (Exception failure) {
            throw new IllegalStateException("Unable to read stored user roles", failure);
        }
    }

    private String writeRoles(List<String> roles) {
        try {
            return mapper.writeValueAsString(roles);
        } catch (Exception failure) {
            throw new IllegalStateException("Unable to serialize user roles", failure);
        }
    }

    private UserAccount activeUser(String keycloakId) {
        UserAccount user = users.findByKeycloakId(keycloakId).orElseThrow();
        if (user.getDeletedAt() != null) throw new NoSuchElementException("User account is deleted");
        return user;
    }

    private UserAccount saveAndPublish(UserAccount user, String eventType) {
        user.setVersion(user.getVersion() + 1);
        user = users.saveAndFlush(user);
        enqueueEvent(user, eventType);
        return user;
    }

    private void enqueueEvent(UserAccount user, String eventType) {
        try {
            Map<String, Object> event = new LinkedHashMap<>();
            event.put("eventId", UUID.randomUUID().toString());
            event.put("eventType", eventType);
            event.put("keycloakId", user.getKeycloakId());
            event.put("username", user.getUsername());
            event.put("email", user.getEmail());
            event.put("firstName", user.getFirstName());
            event.put("lastName", user.getLastName());
            event.put("actorType", user.getActorType());
            event.put("actorReferenceId", user.getActorReferenceId());
            event.put("enabled", user.isEnabled());
            event.put("emailVerified", user.isEmailVerified());
            event.put("roles", readRoles(user));
            event.put("version", user.getVersion());
            event.put("deletedAt", user.getDeletedAt());
            event.put("occurredAt", Instant.now());
            UserEventOutbox row = new UserEventOutbox();
            row.setId(UUID.randomUUID());
            row.setAggregateId(user.getKeycloakId());
            row.setEventType(eventType);
            row.setPayload(mapper.writeValueAsString(event));
            outbox.save(row);
        } catch (Exception failure) {
            throw new IllegalStateException("Unable to enqueue identity event", failure);
        }
    }
}
