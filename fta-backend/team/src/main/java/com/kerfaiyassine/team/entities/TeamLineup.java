package com.kerfaiyassine.team.entities;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "team_match_lineups")
@CompoundIndex(name = "team_match_unique", def = "{'teamId': 1, 'matchId': 1}", unique = true)
public class TeamLineup {
    @Id
    private String id;

    private String teamId;
    private String matchId;
    private String formation;

    @Builder.Default
    private List<String> startingPlayerIds = new ArrayList<>();

    @Builder.Default
    private List<String> benchPlayerIds = new ArrayList<>();

    private Instant updatedAt;
}
