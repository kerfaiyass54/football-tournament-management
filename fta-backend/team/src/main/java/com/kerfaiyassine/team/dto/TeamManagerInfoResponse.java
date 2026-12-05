package com.kerfaiyassine.team.dto;

import com.fasterxml.jackson.databind.JsonNode;
import java.util.List;

public record TeamManagerInfoResponse(
        TeamDTO team,
        List<JsonNode> managers,
        List<String> unavailableSources
) {}
