package com.kerfaiyassine.ticket.dtos;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record BuyTicketRequest(
        @NotBlank String supporterId, @NotNull LocalDate date, @NotNull @Positive Integer quantity) {}
