package com.kerfaiyassine.match.entities;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;
import java.util.Map;
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection="match_events")
public class MatchEvent {
 @Id private String eventId;
 private long sequence;
 private String matchId,tournamentId,homeTeamId,awayTeamId,teamId,playerId,relatedPlayerId;
 private String type,period,description,refereeId,decision;
 private int minute,addedTime;
 private Instant occurredAt;
 private Map<String,Object> metadata;
 @Builder.Default private Boolean eventPublished = false;
 private Instant eventPublishedAt;
}
