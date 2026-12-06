package com.kerfaiyassine.player.dtos;

import com.kerfaiyassine.player.enums.TransfertStatus;
import java.math.BigDecimal;
import java.time.LocalDate;

/** Display-safe transfer offer for the owning player's workspace. */
public record PlayerTransferResponse(
        String id,
        String teamName,
        LocalDate transferDate,
        BigDecimal transferFee,
        String currency,
        TransfertStatus status
) {}
