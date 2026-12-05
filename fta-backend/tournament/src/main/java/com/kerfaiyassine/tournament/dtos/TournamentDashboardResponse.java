package com.kerfaiyassine.tournament.dtos;

import com.fasterxml.jackson.databind.JsonNode;
import java.util.List;

public record TournamentDashboardResponse(
        List<JsonNode> running,
        List<JsonNode> upcoming,
        List<JsonNode> finished,
        List<JsonNode> cancelled,
        List<String> unavailableSources
) {}
