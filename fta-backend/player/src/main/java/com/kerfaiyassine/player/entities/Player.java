package com.kerfaiyassine.player.entities;

import com.kerfaiyassine.player.enums.PlayerPosition;
import com.kerfaiyassine.player.enums.PlayerSituation;
import com.kerfaiyassine.player.enums.PlayerStatus;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import lombok.*;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.FieldType;
import org.springframework.data.mongodb.core.mapping.MongoId;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "players")
public class Player {
    @MongoId(FieldType.STRING)
    private String id;

    @NotBlank
    @Size(max = 100)
    private String name;

    @NotBlank
    @Size(max = 50)
    private String nationality;

    @NotNull
    @Enumerated(EnumType.STRING)
    private PlayerPosition position;

    @NotNull
    @Min(50)
    private Integer ability;

    @NotNull
    @Min(1900)
    private Integer yearOfBirth;

    @Min(0)
    private Integer age;

    @NotNull
    @Enumerated(EnumType.STRING)
    private PlayerStatus status;

    @NotNull
    @Min(0)
    private double marketValue;

    @NotNull
    @Enumerated(EnumType.STRING)
    private PlayerSituation lineup;

    @NotNull
    @Min(1)
    private int number;
    // Team is managed by another microservice.
    private String teamId;
    // MongoDB relationships are represented by document IDs.
    private List<String> transferIds;
    private List<String> contractIds;
    private Boolean renewable;

    @NotNull
    @Min(165)
    private double height;

    @NotNull
    @Min(65)
    private double weight;
}
