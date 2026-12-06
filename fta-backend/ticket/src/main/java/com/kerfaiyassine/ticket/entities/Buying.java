package com.kerfaiyassine.ticket.entities;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "buyings")
public class Buying {
    @Id
    private String id;

    @NotNull
    private LocalDate date;

    private String supporterId;
    private String ticketId;
}
