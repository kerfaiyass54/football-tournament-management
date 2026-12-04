package com.kerfaiyassine.tournament.entities;
import jakarta.validation.constraints.*;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection="group_inclusions")
public class GroupInclude {
 @Id private String id;
 @NotNull @Min(0) private Integer points;
 @NotNull @Min(1) private Integer ranking;
 // Group is local; Team belongs to another microservice.
 private String groupId;
 private String teamId;
}