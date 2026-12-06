package com.kerfaiyassine.train.entities;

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
@Document(collection = "fields")
public class Field {
    @MongoId(FieldType.STRING)
    private String id;

    @NotBlank
    @Size(max = 100)
    private String city;
    // Builder belongs to another service; store its identifier only.
    private String builderId;
}
