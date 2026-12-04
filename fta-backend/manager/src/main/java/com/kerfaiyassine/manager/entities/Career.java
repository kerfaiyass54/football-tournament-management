package com.kerfaiyassine.manager.entities;

import com.kerfaiyassine.manager.enums.CareerStatus;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection = "careers")
public class Career {
    @Id private String id;
    @NotNull @Min(1) private Integer duration;
    @NotNull @Min(1900) private Integer yearStart;
    @NotBlank private String managerId;
    @NotBlank private String teamId;
    @NotNull private Boolean renewable;
    @NotNull private CareerStatus status;
}
