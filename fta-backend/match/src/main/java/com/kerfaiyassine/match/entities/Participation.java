package com.kerfaiyassine.match.entities;

import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "participations")
public class Participation {
    @Id
    private String id;
    // Player and referee are other services; their identifiers are retained only for internal references.
    private String playerId;
    private String teamId;
    private String refereeId;
    private String matchId;

    @NotNull
    @Min(0)
    @Max(150)
    private Integer minutesPlayed;

    @NotNull
    @DecimalMin("0.0")
    @DecimalMax("10.0")
    private Double rating;

    private List<String> cards;

    @NotNull
    @Min(0)
    private Integer goals;

    @NotNull
    @Min(0)
    private Integer assists;

    @Builder.Default
    private Integer eventVersion = 1;

    @Builder.Default
    private Boolean eventPublished = false;

    private Instant updatedAt;
    private Instant eventPublishedAt;

    // Agent prediction is stored separately; referee rating remains authoritative.
    private Double predictedRating;
    private String ratingModelVersion;
    private Instant agentCalculatedAt;
}
