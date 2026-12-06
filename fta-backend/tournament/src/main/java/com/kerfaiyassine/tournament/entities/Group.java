package com.kerfaiyassine.tournament.entities;

import jakarta.validation.constraints.*;
import java.util.List;
import lombok.*;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.FieldType;
import org.springframework.data.mongodb.core.mapping.MongoId;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "groups")
public class Group {
    @MongoId(FieldType.STRING)
    private String id;

    @NotNull
    @Min(2)
    private Integer nbrTeams;

    private List<String> groupIncludeIds;
}
