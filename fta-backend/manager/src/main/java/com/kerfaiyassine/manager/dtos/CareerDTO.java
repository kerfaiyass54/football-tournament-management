package com.kerfaiyassine.manager.dtos;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import lombok.*;

@AllArgsConstructor
@NoArgsConstructor
@Builder
@Getter
@Setter
public class CareerDTO {
    @NotBlank private String managerId;
    @NotBlank private String teamId;
    @NotNull @Min(1) private Integer duration;
    @NotNull @Min(1900) private Integer yearStart;
    @NotNull private Boolean renewable;
    @DecimalMin("0.01") private BigDecimal salary;
}
