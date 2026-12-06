package com.kerfaiyassine.usermanagement.api;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;

public record UserAccountRequest(
    @NotBlank @Size(max=120) String username,
    @NotBlank @Email @Size(max=254) String email,
    @Size(max=120) String firstName,
    @Size(max=120) String lastName,
    @NotBlank @Size(min=12, max=128) String temporaryPassword,
    @NotBlank String actorType,
    @NotBlank String actorReferenceId,
    List<@NotBlank String> roles
) {}