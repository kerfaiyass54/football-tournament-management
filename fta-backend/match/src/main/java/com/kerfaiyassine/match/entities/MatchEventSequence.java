package com.kerfaiyassine.match.entities;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "match_event_sequences")
public class MatchEventSequence {
    @Id
    private String matchId;

    private long sequence;
}
