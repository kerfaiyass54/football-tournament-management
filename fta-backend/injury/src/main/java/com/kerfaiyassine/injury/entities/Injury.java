package com.kerfaiyassine.injury.entities;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(
        name = "injuries",
        indexes = {
            @Index(name = "idx_injuries_player_id", columnList = "player_id"),
            @Index(name = "idx_injuries_date", columnList = "date_of_injury")
        })
public class Injury {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @Column(name = "date_of_injury", nullable = false)
    private LocalDate dateOfInjury;

    @NotNull
    @Positive
    @Column(nullable = false)
    private Integer duration;

    @NotBlank
    @Size(max = 100)
    @Column(nullable = false, length = 100)
    private String type;
    // Player belongs to the Player microservice (MongoDB); store its document ID.
    @NotBlank
    @Column(name = "player_id", nullable = false, length = 24)
    private String playerId;
}
