package com.kerfaiyassine.supporter.DTOs;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LocationDTO {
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
}
