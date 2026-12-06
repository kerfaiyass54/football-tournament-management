package com.kerfaiyassine.usermanagement.api;

import com.kerfaiyassine.usermanagement.model.UserAccount;
import com.kerfaiyassine.usermanagement.service.UserAccountService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/identity/users")
@RequiredArgsConstructor
public class UserAccountController {
    private final UserAccountService service;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserAccount create(@Valid @RequestBody UserAccountRequest request) {
        return service.create(request);
    }

    @GetMapping
    public List<UserAccount> all() {
        return service.all();
    }

    @PutMapping("/{keycloakId}")
    public UserAccount update(
            @PathVariable String keycloakId,
            @Valid @RequestBody UserAccountUpdateRequest request) {
        return service.update(keycloakId, request);
    }

    @PatchMapping("/{keycloakId}/enabled")
    public UserAccount enabled(@PathVariable String keycloakId, @RequestParam boolean value) {
        return service.setEnabled(keycloakId, value);
    }

    @PutMapping("/{keycloakId}/roles")
    public UserAccount roles(
            @PathVariable String keycloakId,
            @Valid @RequestBody UserRolesRequest request) {
        return service.setRoles(keycloakId, request.roles());
    }

    @DeleteMapping("/{keycloakId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String keycloakId) {
        service.delete(keycloakId);
    }

    @PostMapping("/reconcile")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public void reconcile() {
        service.reconcileFromKeycloak();
    }
}