package com.kerfaiyassine.team.dto;

import com.fasterxml.jackson.databind.JsonNode;
import java.util.List;

public record TeamDetailsResponse(
        TeamDetailsTeamDTO team,
        TeamDetailsStatisticsDTO clubStatistics,
        List<JsonNode> matchResults,
        List<JsonNode> tournaments,
        List<PlayerPerformanceDetails> playerPerformances,
        JsonNode performanceStatistics,
        List<String> unavailableSources) {}
