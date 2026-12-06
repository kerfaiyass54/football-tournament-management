package com.kerfaiyassine.tournament.entities;
import jakarta.validation.constraints.*;
import lombok.*;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.FieldType;
import org.springframework.data.mongodb.core.mapping.MongoId;
import java.util.List;
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection="groups")
public class Group {
 @MongoId(FieldType.STRING) private String id;
 @NotNull @Min(2) private Integer nbrTeams;
 private List<String> groupIncludeIds;
}