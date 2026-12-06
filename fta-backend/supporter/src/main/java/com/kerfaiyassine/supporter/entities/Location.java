package com.kerfaiyassine.supporter.entities;

import com.kerfaiyassine.supporter.enums.Continent;
import jakarta.validation.constraints.*;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "locations")
public class Location {
    @Id
    private String id;

    @NotBlank
    @Size(max = 100)
    private String city;

    @NotNull
    @PositiveOrZero
    private Integer number;

    @NotBlank
    @Size(max = 150)
    private String street;

    private Continent continent;
}
