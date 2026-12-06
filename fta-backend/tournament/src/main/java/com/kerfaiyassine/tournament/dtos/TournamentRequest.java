package com.kerfaiyassine.tournament.dtos;

import com.kerfaiyassine.tournament.entities.TournamentFormat;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record TournamentRequest(
        @NotBlank @Size(max = 120) String name,
        @NotBlank String type,
        @NotNull TournamentFormat format,
        @NotNull @Min(2) Integer nbrTeams,
        @NotNull LocalDate dateStart,
        @NotNull LocalDate dateEnd,
        @NotBlank String regulations,
        @NotNull Long organizerId) {}
