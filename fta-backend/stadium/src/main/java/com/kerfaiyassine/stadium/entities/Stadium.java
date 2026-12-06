package com.kerfaiyassine.stadium.entities;

import jakarta.validation.constraints.*;
import lombok.*;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.FieldType;
import org.springframework.data.mongodb.core.mapping.MongoId;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "stadiums")
public class Stadium {
    @MongoId(FieldType.STRING)
    private String id;

    @NotBlank
    @Size(max = 100)
    private String name;

    @NotBlank
    @Size(max = 100)
    private String city;

    @NotNull
    @Min(1)
    private Integer capacity;
    // Cross-service references are stored as IDs only.
    private String builderId;
    private String teamId;
}
