package com.kerfaiyassine.usermanagement.api;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotBlank;
import java.util.List;

public record UserRolesRequest(@NotEmpty List<@NotBlank String> roles) {}