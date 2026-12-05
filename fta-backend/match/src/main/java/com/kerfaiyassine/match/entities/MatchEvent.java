package com.kerfaiyassine.match.entities;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.Map;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "match_events")
public class MatchEvent {
    @Id
    private String eventId;
    private long sequence;
    private String matchId;
    private String tournamentId;
    private String homeTeamId;
    private String awayTeamId;
    private String teamId;
    private String playerId;
    private String relatedPlayerId;
    private String type;
    private String period;
    private String description;
    private String refereeId;
    private String decision;
    private int minute;
    private int addedTime;
    private Instant occurredAt;
    private Map<String, Object> metadata;
    @Builder.Default
    private boolean eventPublished = false;
    private Instant eventPublishedAt;
}
