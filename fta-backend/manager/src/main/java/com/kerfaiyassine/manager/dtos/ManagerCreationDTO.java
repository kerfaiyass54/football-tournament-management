package com.kerfaiyassine.manager.dtos;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor
@NoArgsConstructor
@Builder
@Getter
@Setter
public class ManagerCreationDTO {

    @NotBlank
    @Size(max = 100)
    private String name;

    @Min(1900)
    @Max(2100)
    private int yearOfBirth;

    @NotBlank
    @Size(max = 100)
    private String nationality;
}
