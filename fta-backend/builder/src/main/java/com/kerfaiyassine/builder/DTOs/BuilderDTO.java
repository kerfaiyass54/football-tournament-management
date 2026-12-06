package com.kerfaiyassine.builder.DTOs;

import com.kerfaiyassine.builder.enums.Expertise;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class BuilderDTO {

    private Integer id;

    @NotBlank
    @Size(max = 100)
    private String name;

    @NotBlank
    @Size(max = 50)
    private String nationality;

    @NotNull
    private Expertise expertise;

    @NotNull
    @Min(1800)
    private Integer yearEstablished;

    @NotNull
    @Positive
    private BigDecimal price;
}
