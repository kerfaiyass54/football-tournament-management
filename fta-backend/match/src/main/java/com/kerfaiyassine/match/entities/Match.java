package com.kerfaiyassine.match.entities;

import jakarta.validation.constraints.*;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDate;
import java.time.LocalTime;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection="matches")
public class Match {
    @Id private String id;
    @NotNull private LocalDate date;
    @NotNull private LocalTime time;
    @NotBlank @Size(max=50) private String type;
    @Size(max=100) private String weather;
    // References are IDs because their owning services are separate.
    @NotBlank private String tournamentId;
    @NotBlank private String homeTeamId;
    @NotBlank private String awayTeamId;
    private String refereeId;
    private String stadiumId;
    private String resultId;
}
