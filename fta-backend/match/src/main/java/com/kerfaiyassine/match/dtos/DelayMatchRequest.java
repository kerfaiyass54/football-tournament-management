package com.kerfaiyassine.match.dtos;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalTime;

public record DelayMatchRequest(
        @NotNull LocalDate newDate, @NotNull LocalTime newTime, @Size(max = 500) String reason) {}
