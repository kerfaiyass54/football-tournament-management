package com.kerfaiyassine.team.dto;

import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TeamCreationDTO {
    @NotBlank @Size(max = 100) private String name;
    @NotBlank @Size(max = 100) private String city;
    @NotNull @Min(1890) private Integer establishYear;
    @NotBlank @Pattern(regexp = "#[A-Fa-f0-9]{6}") private String color1;
    @NotBlank @Pattern(regexp = "#[A-Fa-f0-9]{6}") private String color2;
    @NotNull @DecimalMin("0.00") private BigDecimal budget;
}
