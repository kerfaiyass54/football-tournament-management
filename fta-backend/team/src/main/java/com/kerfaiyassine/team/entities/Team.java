package com.kerfaiyassine.team.entities;

import com.kerfaiyassine.team.enums.TeamStatus;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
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
@Document(collection = "teams")
public class Team {
    @MongoId(FieldType.STRING)
    private String id;

    @NotBlank
    @Size(max = 100)
    private String name;

    @NotBlank
    @Size(max = 100)
    private String city;

    @NotNull
    @Min(0)
    private Integer ranking;

    @NotNull
    private LocalDate creationDate;

    @NotBlank
    @Pattern(regexp = "#[A-Fa-f0-9]{6}")
    private String color1;

    @NotBlank
    @Pattern(regexp = "#[A-Fa-f0-9]{6}")
    private String color2;

    @NotNull
    private TeamStatus status;

    @NotNull
    @Min(1890)
    private Integer establishYear;

    @NotNull
    @DecimalMin("0.00")
    private java.math.BigDecimal budget;
    // IDs only: Stadium, Player/Contract and Manager/Career are owned by other services.
    private String stadiumId;
    private List<String> playerIds;
    private List<String> contractIds;
    private List<String> managerIds;
    private List<String> careerIds;
    /** Transfers involving this team; each transfer references exactly one team. */
    private List<String> transferIds;
}
