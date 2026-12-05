package com.kerfaiyassine.player.entities;

import com.kerfaiyassine.player.enums.TransfertStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.FieldType;
import org.springframework.data.mongodb.core.mapping.MongoId;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Records a player's move between two teams.
 *
 * Team and Contract are owned by other services / MongoDB documents, so this
 * document stores their identifiers instead of database object references.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "transferts")
public class Transfert {

    @MongoId(FieldType.STRING)
    private String id;

    @NotBlank
    private String playerId;

    @NotBlank
    /** The single team involved in this transfer (Team service reference). */
    @NotBlank
    private String teamId;

    /**
     * Identifier of the associated contract document in the Player service.
     */
    private String contractId;

    @NotNull
    private LocalDate transferDate;

    @NotNull
    @DecimalMin(value = "0.00")
    private BigDecimal transferFee;

    /**
     * ISO 4217 currency code, for example EUR or USD.
     */
    @NotBlank
    @Size(min = 3, max = 3)
    @Pattern(regexp = "[A-Z]{3}", message = "Currency must be a three-letter ISO 4217 code")
    private String currency;

    @NotNull
    private TransfertStatus status;
}
