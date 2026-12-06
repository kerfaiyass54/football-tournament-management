package com.kerfaiyassine.tournament.entities;

import jakarta.validation.constraints.*;
import lombok.*;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.FieldType;
import org.springframework.data.mongodb.core.mapping.MongoId;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "group_inclusions")
public class GroupInclude {
    @MongoId(FieldType.STRING)
    private String id;

    @Builder.Default
    @NotNull
    @Min(0)
    private Integer points = 0;

    @NotNull
    @Min(1)
    private Integer ranking;

    @Builder.Default
    private Integer goalsFor = 0;

    @Builder.Default
    private Integer goalsAgainst = 0;

    @Builder.Default
    private Integer wins = 0;

    @Builder.Default
    private Integer draws = 0;

    @Builder.Default
    private Integer losses = 0;

    private String groupId;
    private String teamId;
}
