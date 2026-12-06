package com.kerfaiyassine.team.dto;

import com.fasterxml.jackson.databind.JsonNode;
import java.util.List;

/** Player performances grouped by display name rather than a foreign-key ID. */
public record PlayerPerformanceDetails(String playerName, List<JsonNode> performances) {}
