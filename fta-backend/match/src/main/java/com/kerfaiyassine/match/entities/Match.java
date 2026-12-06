package com.kerfaiyassine.match.entities;

import jakarta.validation.constraints.*;
import java.time.*;
import java.util.*;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.Indexed;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "matches")
public class Match {
    @Id
    private String id;

    @NotNull
    private LocalDate date;

    @NotNull
    private LocalTime time;

    @Size(max = 100)
    private String type;

    @Size(max = 100)
    private String weather;

    @NotBlank
    private String tournamentId;

    @NotBlank
    private String homeTeamId;

    @NotBlank
    private String awayTeamId;

    private String refereeId;
    private String stadiumId;
    private String round;
    private Integer matchNumber;

    @Builder.Default
    private MatchStatus status = MatchStatus.SCHEDULED;

    @Indexed(unique = true, sparse = true)
    private String sourceEventId;

    private String resultId;
    private String delayReason;
    private LocalDate originalDate;
    private LocalTime originalTime;

    @Builder.Default
    private List<String> participationIds = new ArrayList<>();
}
