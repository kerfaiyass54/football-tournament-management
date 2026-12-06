package com.kerfaiyassine.supporter.entities;

import jakarta.validation.constraints.*;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "supporters")
public class Supporter {
    @Id
    private String id;

    @NotBlank
    @Size(max = 100)
    private String name;

    @NotNull
    @Min(0)
    @Max(120)
    private Integer age;

    @NotBlank
    @Size(max = 100)
    private String nationality;

    private String locationId;
}
