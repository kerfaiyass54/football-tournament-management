package com.kerfaiyassine.admin.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.admin.dtos.CreateAdminUserRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import java.util.List;
import java.util.Map;
import java.time.Instant;

@Service
@RequiredArgsConstructor
public class KeycloakAdminService {
    private final RestClient.Builder clients;
    @Value("${keycloak.server-url}") private String serverUrl;
    @Value("${keycloak.realm}") private String realm;
    @Value("${keycloak.admin-client-id}") private String clientId;
    @Value("${keycloak.admin-client-secret}") private String clientSecret;
    private volatile String cachedAccessToken;
    private volatile Instant accessTokenExpiresAt = Instant.EPOCH;

    public JsonNode users(int first, int max, String search) {
        return admin().get().uri(uri -> {
            var builder = uri.path("/admin/realms/{realm}/users").queryParam("first", first).queryParam("max", max);
            if (search != null && !search.isBlank()) builder.queryParam("search", search);
            return builder.build(realm);
        }).retrieve().body(JsonNode.class);
    }

    public long countUsers() {
        JsonNode count = admin().get().uri("/admin/realms/{realm}/users/count", realm).retrieve().body(JsonNode.class);
        return count == null ? -1 : count.asLong(-1);
    }

    public JsonNode createUser(CreateAdminUserRequest request) {
        Map<String, Object> payload = Map.of(
                "username", request.username(), "email", request.email(),
                "firstName", request.firstName(), "lastName", request.lastName(),
                "enabled", request.enabled(),
                "credentials", List.of(Map.of("type", "password", "value", request.password(), "temporary", true))
        );
        admin().post().uri("/admin/realms/{realm}/users", realm).contentType(MediaType.APPLICATION_JSON)
                .body(payload).retrieve().toBodilessEntity();
        JsonNode matches = users(0, 100, request.username());
        if (matches != null && matches.isArray()) {
            for (JsonNode user : matches) if (request.username().equals(user.path("username").asText())) return user;
        }
        return null;
    }

    public JsonNode user(String userId) {
        return admin().get().uri("/admin/realms/{realm}/users/{id}", realm, userId).retrieve().body(JsonNode.class);
    }

    public JsonNode updateEnabled(String userId, boolean enabled) {
        JsonNode current = user(userId);
        var payload = new java.util.LinkedHashMap<String, Object>();
        current.fields().forEachRemaining(entry -> payload.put(entry.getKey(), entry.getValue()));
        payload.put("enabled", enabled);
        admin().put().uri("/admin/realms/{realm}/users/{id}", realm, userId)
                .contentType(MediaType.APPLICATION_JSON).body(payload).retrieve().toBodilessEntity();
        return user(userId);
    }

    public void deleteUser(String userId) {
        admin().delete().uri("/admin/realms/{realm}/users/{id}", realm, userId).retrieve().toBodilessEntity();
    }

    public void replaceRealmRoles(String userId, List<String> roleNames) {
        JsonNode current = admin().get().uri("/admin/realms/{realm}/users/{id}/role-mappings/realm", realm, userId)
                .retrieve().body(JsonNode.class);
        List<JsonNode> remove = new java.util.ArrayList<>();
        java.util.Set<String> currentNames = new java.util.HashSet<>();
        if (current != null && current.isArray()) {
            for (JsonNode role : current) {
                String name = role.path("name").asText();
                currentNames.add(name);
                boolean builtIn = name.equals("offline_access") || name.equals("uma_authorization")
                        || name.startsWith("default-roles-");
                if (!builtIn && !roleNames.contains(name)) remove.add(role);
            }
        }
        if (!remove.isEmpty()) {
            admin().method(HttpMethod.DELETE)
                    .uri("/admin/realms/{realm}/users/{id}/role-mappings/realm", realm, userId)
                    .contentType(MediaType.APPLICATION_JSON).body(remove).retrieve().toBodilessEntity();
        }
        List<JsonNode> add = roleNames.stream().filter(name -> !currentNames.contains(name))
                .map(name -> admin().get().uri("/admin/realms/{realm}/roles/{name}", realm, name)
                        .retrieve().body(JsonNode.class)).toList();
        if (!add.isEmpty()) {
            admin().post().uri("/admin/realms/{realm}/users/{id}/role-mappings/realm", realm, userId)
                    .contentType(MediaType.APPLICATION_JSON).body(add).retrieve().toBodilessEntity();
        }
    }

    private RestClient admin() {
        return clients.baseUrl(serverUrl).defaultHeader("Authorization", "Bearer " + accessToken()).build();
    }

    private synchronized String accessToken() {
        Instant now = Instant.now();
        if (cachedAccessToken != null && now.plusSeconds(30).isBefore(accessTokenExpiresAt)) return cachedAccessToken;
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("grant_type", "client_credentials");
        form.add("client_id", clientId);
        form.add("client_secret", clientSecret);
        JsonNode token = clients.build().post()
                .uri(serverUrl + "/realms/{realm}/protocol/openid-connect/token", realm)
                .contentType(MediaType.APPLICATION_FORM_URLENCODED).body(form)
                .retrieve().body(JsonNode.class);
        if (token == null || token.path("access_token").asText().isBlank())
            throw new IllegalStateException("Keycloak admin service account did not return an access token");
        cachedAccessToken = token.path("access_token").asText();
        accessTokenExpiresAt = now.plusSeconds(Math.max(30, token.path("expires_in").asLong(60)));
        return cachedAccessToken;
    }
}
