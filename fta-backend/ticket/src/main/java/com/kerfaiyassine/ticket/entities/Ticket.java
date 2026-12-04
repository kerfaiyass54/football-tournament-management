package com.kerfaiyassine.ticket.entities;
import jakarta.validation.constraints.*;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.math.BigDecimal;
import java.util.List;
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection="tickets")
public class Ticket {
 @Id private String id;
 @NotNull @DecimalMin("0.00") private BigDecimal price;
 @NotNull @Min(1) private Integer quantity;
 // Match is another microservice; buying records are local Mongo documents.
 private String matchId;
 private List<String> buyingIds;
}