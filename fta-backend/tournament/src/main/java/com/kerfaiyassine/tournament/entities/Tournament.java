package com.kerfaiyassine.tournament.entities;
import jakarta.validation.constraints.*;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDate;
import java.util.List;
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection="tournaments")
public class Tournament {
 @Id private String id;
 @NotBlank @Size(max=120) private String name;
 @NotBlank @Size(max=50) private String type;
 @NotNull @Min(2) private Integer nbrTeams;
 @NotNull private LocalDate dateStart;
 @NotNull private LocalDate dateEnd;
 // Organizer is PostgreSQL in a different service.
 private Long organizerId;
 private List<String> groupIds;
}