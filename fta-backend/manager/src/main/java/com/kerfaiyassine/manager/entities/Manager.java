package com.kerfaiyassine.manager.entities;
import jakarta.validation.constraints.*;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection="managers")
public class Manager {
 @Id private String id;
 @NotBlank @Size(max=100) private String name;
 @NotBlank @Size(max=100) private String nationality;
 @NotBlank @Size(max=100) private String careerStatus;
 @NotBlank @Size(max=50) private String status;
 // MongoDB references are represented by identifiers.
 private List<String> careerIds;
 private List<String> teamIds;
}