package com.kerfaiyassine.ticket.entities;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "tickets")
public class Ticket {
    @Id
    private String id;

    @NotNull
    @DecimalMin("0.00")
    private BigDecimal price;

    @NotNull
    @Min(1)
    private Integer quantity;
    // Match is another microservice; store only its identifier.
    @NotBlank
    private String matchId;

    @Builder.Default
    private Integer soldQuantity = 0;

    @Builder.Default
    private List<String> buyingIds = new ArrayList<>();
}
