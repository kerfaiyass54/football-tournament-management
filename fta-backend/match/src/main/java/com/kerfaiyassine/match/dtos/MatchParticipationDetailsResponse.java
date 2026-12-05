package com.kerfaiyassine.match.dtos;
import java.util.List;
public record MatchParticipationDetailsResponse(String id, String playerName, Integer minutesPlayed, Double rating, List<String> cards, Integer goals, Integer assists) {}
