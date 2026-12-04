package com.kerfaiyassine.match.entities;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection = "matches")
public class Match {
    @Id private String id;
    @NotNull private LocalDate date;
    @NotNull private LocalTime time;
    @Size(max = 100) private String type;
    @Size(max = 100) private String weather;
    // Cross-service references are IDs.
    private String tournamentId;
    private String teamId;
    private String refereeId;
    // Local MongoDB relationships also use IDs.
    private String resultId;
    private List<String> participationIds;
}
