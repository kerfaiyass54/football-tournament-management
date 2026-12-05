package com.kerfaiyassine.player.dtos;

import com.kerfaiyassine.player.enums.PlayerPosition;
import com.kerfaiyassine.player.enums.PlayerSituation;
import com.kerfaiyassine.player.enums.PlayerStatus;

public record PlayerDetailsResponse(
        String id,
        String name,
        int number,
        int age,
        String nationality,
        PlayerPosition position,
        Integer ability,
        PlayerSituation situation,
        double marketValue,
        double height,
        double weight,
        PlayerStatus status,
        String teamName
) {}
