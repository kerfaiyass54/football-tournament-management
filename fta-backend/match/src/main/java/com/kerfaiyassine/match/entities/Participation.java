package com.kerfaiyassine.match.entities;
import jakarta.validation.constraints.*;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection="participations")
public class Participation {
 @Id private String id;
 // Player is another service; Match is a local Mongo document.
 private String playerId;
 private String matchId;
 @NotNull @Min(0) @Max(150) private Integer minutesPlayed;
 @NotNull @DecimalMin("0.0") @DecimalMax("10.0") private Double rating;
 private List<String> cards;
 @NotNull @Min(0) private Integer goals;
 @NotNull @Min(0) private Integer assists;
}