package com.kerfaiyassine.injury.entities;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import lombok.*;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
@Entity
@Table(name = "injuries", indexes = {
    @Index(name = "idx_injuries_player_id", columnList = "player_id"),
    @Index(name = "idx_injuries_date", columnList = "date_of_injury"),
    @Index(name = "idx_injuries_status_player", columnList = "status, player_id")
})
public class Injury {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotNull @Column(name = "date_of_injury", nullable = false)
    private LocalDate dateOfInjury;
    @NotNull @Positive @Column(nullable = false)
    private Integer duration;
    @NotBlank @Size(max = 100) @Column(nullable = false, length = 100)
    private String type;
    @NotBlank @Column(name = "player_id", nullable = false, length = 24)
    private String playerId;
    @NotNull @Enumerated(EnumType.STRING) @Column(nullable = false, length = 32)
    @Builder.Default private InjuryStatus status = InjuryStatus.PENDING_START;
    @Column(name = "cure_cost", precision = 19, scale = 2)
    private BigDecimal cureCost;
    @Column(name = "cure_started_at")
    private Instant cureStartedAt;

    @Column(name = "source_event_id", unique = true, length = 128)
    private String sourceEventId;
}