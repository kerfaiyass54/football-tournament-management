package com.kerfaiyassine.team.dto;

import com.fasterxml.jackson.databind.JsonNode;
import java.util.List;
import java.util.Map;

public record TeamRosterResponse(
        TeamDTO team,
        List<JsonNode> players,
        Map<String, List<JsonNode>> injuriesByPlayer,
        int totalPlayers,
        int injuredPlayers,
        int availablePlayers,
        List<String> unavailableSources
) {}
