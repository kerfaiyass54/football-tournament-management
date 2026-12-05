package com.kerfaiyassine.train.entities;
import jakarta.validation.constraints.*;
import lombok.*;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.FieldType;
import org.springframework.data.mongodb.core.mapping.MongoId;
import java.time.LocalDate;
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection="trainings")
public class Training {
 @MongoId(FieldType.STRING) private String id;
 @NotNull private LocalDate date;
 @NotNull @Positive private Integer duration;
 @NotBlank @Size(max=100) private String exerciseType;
 @NotBlank private String teamId;
 @NotBlank private String fieldId;
}