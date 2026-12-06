package com.kerfaiyassine.manager.dtos;

import com.kerfaiyassine.manager.enums.ManagerStatus;
import java.util.List;

public record ManagerDetailsResponse(
        String id,
        String name,
        Integer yearOfBirth,
        String nationality,
        ManagerStatus status,
        String careerStatus,
        List<String> teamNames) {}
