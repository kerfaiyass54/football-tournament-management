package com.kerfaiyassine.train.entities;

import jakarta.validation.constraints.*;
import java.time.LocalDate;
import lombok.*;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.FieldType;
import org.springframework.data.mongodb.core.mapping.MongoId;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "trainings")
public class Training {
    @MongoId(FieldType.STRING)
    private String id;

    @NotNull
    private LocalDate date;

    @NotNull
    @Positive
    private Integer duration;

    @NotBlank
    @Size(max = 100)
    private String exerciseType;

    @NotBlank
    private String teamId;

    @NotBlank
    private String fieldId;

    @Builder.Default
    private TrainingStatus status = TrainingStatus.SCHEDULED;

    @Builder.Default
    private boolean completionEventPublished = false;
}
