package com.kerfaiyassine.usermanagement.api;

import com.kerfaiyassine.usermanagement.model.UserAccount;
import com.kerfaiyassine.usermanagement.service.UserAccountService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/users") @RequiredArgsConstructor
public class UserAccountController {
    private final UserAccountService service;
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public UserAccount create(@Valid @RequestBody UserAccountRequest request){ return service.create(request); }
    @GetMapping public List<UserAccount> all(){ return service.all(); }
    @PatchMapping("/{keycloakId}/enabled")
    public UserAccount enabled(@PathVariable String keycloakId,@RequestParam boolean value){ return service.setEnabled(keycloakId,value); }
}