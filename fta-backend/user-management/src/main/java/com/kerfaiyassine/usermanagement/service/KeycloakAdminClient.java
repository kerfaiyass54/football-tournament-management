package com.kerfaiyassine.usermanagement.service;

import java.time.Instant;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.HttpClientErrorException;

@Component
public class KeycloakAdminClient {
    private final RestClient client;
    private final String realm;
    private final String clientId;
    private final String clientSecret;
    private volatile String cachedAdminToken;
    private volatile Instant tokenExpiresAt = Instant.EPOCH;

    public KeycloakAdminClient(
            RestClient.Builder builder,
            @Value("${app.keycloak.base-url}") String baseUrl,
            @Value("${app.keycloak.realm}") String realm,
            @Value("${app.keycloak.client-id}") String clientId,
            @Value("${app.keycloak.client-secret}") String clientSecret) {
        this.client = builder.baseUrl(baseUrl).build();
        this.realm = realm;
        this.clientId = clientId;
        this.clientSecret = clientSecret;
    }

    private synchronized String adminToken() {
        Instant now = Instant.now();
        if (cachedAdminToken != null && tokenExpiresAt.isAfter(now.plusSeconds(30))) {
            return cachedAdminToken;
        }
        var form = new LinkedMultiValueMap<String, String>();
        form.add("grant_type", "client_credentials");
        form.add("client_id", clientId);
        form.add("client_secret", clientSecret);
        Map<?, ?> response = client.post()
                .uri("/realms/" + realm + "/protocol/openid-connect/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(form)
                .retrieve()
                .body(Map.class);
        Object token = response == null ? null : response.get("access_token");
        if (token == null) {
            throw new IllegalStateException("Keycloak admin client did not return an access token");
        }
        Object expires = response.get("expires_in");
        long lifetime = expires instanceof Number number ? number.longValue() : 60L;
        cachedAdminToken = token.toString();
        tokenExpiresAt = now.plusSeconds(Math.max(30L, lifetime));
        return cachedAdminToken;
    }

    private RestClient.RequestHeadersSpec<?> authorizedGet(String uri) {
        return client.get().uri(uri).header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken());
    }

    public String createUser(Map<String, Object> user) {
        ResponseEntity<Void> response = client.post()
                .uri("/admin/realms/" + realm + "/users")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken())
                .contentType(MediaType.APPLICATION_JSON)
                .body(user)
                .retrieve()
                .toBodilessEntity();
        String location = response.getHeaders().getFirst(HttpHeaders.LOCATION);
        if (location == null) {
            throw new IllegalStateException("Keycloak did not return the created user location");
        }
        return location.substring(location.lastIndexOf('/') + 1);
    }

    public Map<String, Object> getUser(String id) {
        return authorizedGet("/admin/realms/" + realm + "/users/" + id)
                .retrieve().body(Map.class);
    }

    public Optional<Map<String, Object>> findUserById(String id) {
        try {
            return Optional.ofNullable(getUser(id));
        } catch (HttpClientErrorException.NotFound missing) {
            return Optional.empty();
        }
    }

    /** Finds the Keycloak identity carrying the role-service actor attributes. */
    public Optional<Map<String, Object>> findUserByActorReference(String actorType, String actorReferenceId) {
        return listUsers().stream()
                .filter(user -> {
                    Map<?, ?> attributes = user.get("attributes") instanceof Map<?, ?> map ? map : Map.of();
                    return actorType.equals(attribute(attributes, "actorType"))
                            && actorReferenceId.equals(attribute(attributes, "actorReferenceId"));
                })
                .findFirst();
    }

    private String attribute(Map<?, ?> attributes, String name) {
        Object value = attributes.get(name);
        if (value instanceof Collection<?> values) {
            return values.stream().findFirst().map(Object::toString).orElse(null);
        }
        return value == null ? null : value.toString();
    }

    public List<Map<String, Object>> listUsers() {
        List<Map<String, Object>> users = new ArrayList<>();
        int first = 0;
        int pageSize = 100;
        while (true) {
            List<Map<String, Object>> page = authorizedGet(
                    "/admin/realms/" + realm + "/users?first=" + first + "&max=" + pageSize)
                    .retrieve().body(List.class);
            if (page == null || page.isEmpty()) break;
            users.addAll(page);
            if (page.size() < pageSize) break;
            first += pageSize;
        }
        return users;
    }

    public void updateUser(String id, Map<String, Object> representation) {
        client.put()
                .uri("/admin/realms/" + realm + "/users/" + id)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken())
                .contentType(MediaType.APPLICATION_JSON)
                .body(representation)
                .retrieve()
                .toBodilessEntity();
    }

    public void setEnabled(String id, boolean enabled) {
        Map<String, Object> user = getUser(id);
        user.put("enabled", enabled);
        updateUser(id, user);
    }

    public void deleteUser(String id) {
        client.delete()
                .uri("/admin/realms/" + realm + "/users/" + id)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken())
                .retrieve()
                .toBodilessEntity();
    }

    public List<String> realmRoles(String userId) {
        List<Map<String, Object>> roles = authorizedGet(
                "/admin/realms/" + realm + "/users/" + userId + "/role-mappings/realm")
                .retrieve().body(List.class);
        if (roles == null) return List.of();
        return roles.stream().map(role -> Objects.toString(role.get("name"), ""))
                .filter(name -> !name.isBlank()).sorted().toList();
    }

    public void replaceRealmRoles(String userId, Collection<String> roleNames) {
        List<Map<String, Object>> current = authorizedGet(
                "/admin/realms/" + realm + "/users/" + userId + "/role-mappings/realm")
                .retrieve().body(List.class);
        List<Map<String, Object>> applicationRoles = current == null ? List.of()
                : current.stream()
                    .filter(role -> RoleCatalog.isApplicationRole(Objects.toString(role.get("name"), null)))
                    .toList();
        if (!applicationRoles.isEmpty()) {
            client.method(HttpMethod.DELETE)
                    .uri("/admin/realms/" + realm + "/users/" + userId + "/role-mappings/realm")
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(applicationRoles)
                    .retrieve().toBodilessEntity();
        }
        if (roleNames == null || roleNames.isEmpty()) return;
        List<Map<String, Object>> requested = roleNames.stream().distinct().map(this::realmRole).toList();
        client.post()
                .uri("/admin/realms/" + realm + "/users/" + userId + "/role-mappings/realm")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken())
                .contentType(MediaType.APPLICATION_JSON)
                .body(requested)
                .retrieve().toBodilessEntity();
    }

    private Map<String, Object> realmRole(String name) {
        return authorizedGet("/admin/realms/" + realm + "/roles/" + name)
                .retrieve().body(Map.class);
    }
}
