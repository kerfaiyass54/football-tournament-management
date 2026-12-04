package com.kerfaiyassine.manager.entities;
import jakarta.validation.constraints.*;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection="careers")
public class Career {
 @Id private String id;
 @NotNull @Min(0) private Integer duration;
 @NotNull @Min(1900) private Integer yearStart;
 @NotBlank private String managerId;
 @NotBlank private String teamId;
}