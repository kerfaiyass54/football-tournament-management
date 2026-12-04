package com.kerfaiyassine.manager.entities;

import com.kerfaiyassine.manager.enums.ManagerOfferStatus;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.Instant;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection = "manager_offers")
public class ManagerOffer {
    @Id private String id;
    private String managerId;
    private String teamId;
    private Integer duration;
    private Integer yearStart;
    private BigDecimal salary;
    private Boolean renewable;
    private ManagerOfferStatus status;
    private Instant createdAt;
    private Instant decidedAt;
}
