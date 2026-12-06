package com.kerfaiyassine.tournament.entities;

import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.*;
import lombok.*;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.FieldType;
import org.springframework.data.mongodb.core.mapping.MongoId;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "tournaments")
public class Tournament {
    @MongoId(FieldType.STRING)
    private String id;

    @NotBlank
    @Size(max = 120)
    private String name;

    @NotBlank
    @Size(max = 50)
    private String type;

    @NotNull
    private TournamentFormat format;

    @NotNull
    @Min(2)
    private Integer nbrTeams;

    @NotNull
    private LocalDate dateStart;

    @NotNull
    private LocalDate dateEnd;

    @NotBlank
    private String regulations;

    private Long organizerId;

    @Builder.Default
    private List<String> teamIds = new ArrayList<>();

    @Builder.Default
    private List<String> groupIds = new ArrayList<>();

    @Builder.Default
    private TournamentStatus status = TournamentStatus.DRAFT;
}
