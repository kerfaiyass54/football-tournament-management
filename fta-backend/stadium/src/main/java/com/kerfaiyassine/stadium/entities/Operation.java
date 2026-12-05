package com.kerfaiyassine.stadium.entities;

import com.kerfaiyassine.stadium.enums.OperationStatus;
import com.kerfaiyassine.stadium.enums.OperationType;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Document(collection = "operations")
public class Operation {
    @Id private String id;
    @NotBlank @Size(min = 3, max = 120) private String name;
    @Size(max = 2000) private String description;
    @NotNull @Enumerated(EnumType.STRING) private OperationType type;
    @NotNull private Instant startTime;
    @NotNull private Instant endTime;
    @NotNull private OperationStatus status;
    // Stadium is owned by this service; still use its document ID.
    @NotBlank private String stadiumId;
}
