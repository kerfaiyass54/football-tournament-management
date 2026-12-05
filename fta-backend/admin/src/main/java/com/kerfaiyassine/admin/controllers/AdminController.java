package com.kerfaiyassine.admin.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.admin.dtos.CreateAdminUserRequest;
import com.kerfaiyassine.admin.dtos.UpdateUserRolesRequest;
import com.kerfaiyassine.admin.services.AdminPlatformService;
import com.kerfaiyassine.admin.services.KeycloakAdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import java.util.Map;

@RestController
@RequestMapping("/admin")
@CrossOrigin
@RequiredArgsConstructor
public class AdminController {
    private final KeycloakAdminService keycloak;
    private final AdminPlatformService platform;
    private final RestClient.Builder clients;
    @Value("${services.supporter-url:http://localhost:8091}") private String supporterUrl;

    @GetMapping("/users")
    public JsonNode users(@RequestParam(defaultValue = "0") int page,
                          @RequestParam(defaultValue = "25") int size,
                          @RequestParam(required = false) String search) {
        if (page < 0 || size < 1 || size > 100) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid pagination");
        return keycloak.users(page * size, size, search);
    }
    @GetMapping("/users/count")
    public long userCount() { return keycloak.countUsers(); }

    @PostMapping("/users")
    @ResponseStatus(HttpStatus.CREATED)
    public JsonNode createUser(@Valid @RequestBody CreateAdminUserRequest request) { return keycloak.createUser(request); }
    @GetMapping("/users/{id}")
    public JsonNode user(@PathVariable String id) { return keycloak.user(id); }
    @PatchMapping("/users/{id}/enabled")
    public JsonNode enabled(@PathVariable String id, @RequestParam boolean value) { return keycloak.updateEnabled(id, value); }
    @PutMapping("/users/{id}/roles")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void roles(@PathVariable String id, @Valid @RequestBody UpdateUserRolesRequest request) { keycloak.replaceRealmRoles(id, request.roles()); }
    @DeleteMapping("/users/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteUser(@PathVariable String id) { keycloak.deleteUser(id); }

    @GetMapping("/locations")
    public JsonNode locations() { return supporter().get().uri("/location").retrieve().body(JsonNode.class); }
    @PostMapping("/locations")
    @ResponseStatus(HttpStatus.CREATED)
    public JsonNode createLocation(@RequestBody JsonNode request) { return supporter().post().uri("/location").contentType(MediaType.APPLICATION_JSON).body(request).retrieve().body(JsonNode.class); }
    @PutMapping("/locations/{id}")
    public JsonNode updateLocation(@PathVariable String id, @RequestBody JsonNode request) { return supporter().put().uri("/location/{id}", id).contentType(MediaType.APPLICATION_JSON).body(request).retrieve().body(JsonNode.class); }
    @DeleteMapping("/locations/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteLocation(@PathVariable String id) { supporter().delete().uri("/location/{id}", id).retrieve().toBodilessEntity(); }
    @GetMapping("/stats")
    public Map<String, Object> stats() { return platform.statistics(); }

    private RestClient supporter() { return clients.baseUrl(supporterUrl).build(); }
}
