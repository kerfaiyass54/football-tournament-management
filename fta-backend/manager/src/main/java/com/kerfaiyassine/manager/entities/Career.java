package com.kerfaiyassine.manager.entities;

import com.kerfaiyassine.manager.enums.CareerStatus;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import lombok.*;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.FieldType;
import org.springframework.data.mongodb.core.mapping.MongoId;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "careers")
public class Career {
    @MongoId(FieldType.STRING)
    private String id;

    @NotNull
    @Min(1)
    private Integer duration;

    @NotNull
    @Min(1900)
    private Integer yearStart;

    @NotBlank
    private String managerId;

    @NotBlank
    private String teamId;

    @NotNull
    private Boolean renewable;

    @NotNull
    private CareerStatus status;

    private BigDecimal salary;
}
