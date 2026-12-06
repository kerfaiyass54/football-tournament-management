package com.kerfaiyassine.team.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;

public record TeamLineupRequest(
        @NotBlank String formation,
        @NotEmpty @Size(min = 11, max = 11) List<String> startingPlayerIds,
        @Size(max = 12) List<String> benchPlayerIds
) {}
