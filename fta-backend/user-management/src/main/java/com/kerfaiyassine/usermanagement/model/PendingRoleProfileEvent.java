package com.kerfaiyassine.usermanagement.model;

import jakarta.persistence.*;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "pending_role_profile_events")
public class PendingRoleProfileEvent {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "event_id", nullable = false, unique = true, length = 120)
    private String eventId;

    @Column(name = "source_service", nullable = false, length = 40)
    private String sourceService;

    @Column(name = "actor_reference_id", nullable = false, length = 120)
    private String actorReferenceId;

    @Column(name = "actor_role", nullable = false, length = 40)
    private String role;

    @Column(name = "display_name", nullable = false, length = 200)
    private String name;

    @Column(nullable = false, columnDefinition = "text")
    private String payload;

    @Column(name = "received_at", nullable = false)
    private Instant receivedAt = Instant.now();

    @Column(nullable = false)
    private int attempts;

    @Column(name = "last_error", columnDefinition = "text")
    private String lastError;

    @Column(name = "processed_at")
    private Instant processedAt;
}
