package com.kerfaiyassine.supporter.DTOs;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.time.LocalDate;

public record TicketPurchaseRequest(@NotNull LocalDate date, @NotNull @Positive Integer quantity) {}
