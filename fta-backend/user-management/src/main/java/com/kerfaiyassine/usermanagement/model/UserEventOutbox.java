package com.kerfaiyassine.usermanagement.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
import lombok.*;

@Getter @Setter @NoArgsConstructor
@Entity @Table(name="user_event_outbox")
public class UserEventOutbox {
    @Id private UUID id;
    @Column(name="aggregate_id",nullable=false) private String aggregateId;
    @Column(name="event_type",nullable=false) private String eventType;
    @Column(nullable=false,columnDefinition="text") private String payload;
    @Column(name="created_at",nullable=false,updatable=false) private Instant createdAt=Instant.now();
    @Column(name="published_at") private Instant publishedAt;
    @Column(nullable=false) private int attempts;
}