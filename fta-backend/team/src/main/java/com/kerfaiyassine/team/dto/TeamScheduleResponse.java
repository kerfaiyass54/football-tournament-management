package com.kerfaiyassine.team.dto;

import com.fasterxml.jackson.databind.JsonNode;
import java.time.LocalDate;
import java.util.List;

public record TeamScheduleResponse(
        TeamDTO team,
        LocalDate from,
        LocalDate to,
        List<JsonNode> matches,
        List<JsonNode> trainings,
        List<JsonNode> finishedEvents,
        List<String> unavailableSources
) {}
