package com.kerfaiyassine.match.entities;

import jakarta.validation.constraints.*;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "results")
public class Result {
    @Id
    private String id;

    @NotBlank
    private String matchId;

    @NotBlank
    private String tournamentId;

    @NotBlank
    private String homeTeamId;

    @NotBlank
    private String awayTeamId;

    @NotNull
    @Min(0)
    private Integer homeGoals;

    @NotNull
    @Min(0)
    private Integer awayGoals;

    private String winnerTeamId;
}
