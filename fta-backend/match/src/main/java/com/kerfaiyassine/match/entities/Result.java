package com.kerfaiyassine.match.entities;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection="results")
public class Result {
    @Id private String id;
    @NotNull @Min(0) private Integer goals;
    @NotBlank private String matchId;
    @NotBlank private String teamId;
}
