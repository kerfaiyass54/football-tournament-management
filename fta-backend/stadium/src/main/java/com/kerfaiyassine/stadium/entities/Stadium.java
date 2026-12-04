package com.kerfaiyassine.stadium.entities;

import jakarta.validation.constraints.*;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection = "stadiums")
public class Stadium {
    @Id private String id;
    @NotBlank @Size(max = 100) private String name;
    @NotBlank @Size(max = 100) private String city;
    @NotNull @Min(1) private Integer capacity;
    // Cross-service references are stored as IDs only.
    private String builderId;
    private String teamId;
}
