package com.kerfaiyassine.builder.DTOs;

import com.kerfaiyassine.builder.enums.Expertise;
import java.math.BigDecimal;
import java.util.List;

public record BuilderDetailsResponse(
        Integer id,
        String name,
        String nationality,
        Expertise expertise,
        Integer yearEstablished,
        BigDecimal price,
        List<String> stadiumNames,
        List<String> fieldNames) {}
