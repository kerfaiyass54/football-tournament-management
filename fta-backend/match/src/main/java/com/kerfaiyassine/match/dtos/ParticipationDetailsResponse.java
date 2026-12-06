package com.kerfaiyassine.match.dtos;

import java.util.List;

public record ParticipationDetailsResponse(
        String id,
        String playerName,
        Integer shirtNumber,
        String position,
        Integer minutesPlayed,
        Double rating,
        List<String> cards,
        Integer goals,
        Integer assists) {}
