package com.kerfaiyassine.team.dto;

import com.fasterxml.jackson.databind.JsonNode;
import java.util.List;
import java.util.Map;

public record TeamDetailsResponse(
        TeamDTO team,
        TeamStatistics clubStatistics,
        List<JsonNode> matchResults,
        List<JsonNode> tournaments,
        Map<String, List<JsonNode>> playerPerformances,
        JsonNode performanceStatistics,
        List<String> unavailableSources
) {}
