package com.kerfaiyassine.usermanagement.api;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UserAccountRequest(
    @NotBlank @Size(max=120) String username,
    @NotBlank @Email @Size(max=254) String email,
    @Size(max=120) String firstName,
    @Size(max=120) String lastName,
    @NotBlank String temporaryPassword,
    String actorType,
    String actorReferenceId
) {}