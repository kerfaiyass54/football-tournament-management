package com.kerfaiyassine.team.events;

import com.fasterxml.jackson.databind.JsonNode;

public record PlayerInjuryChangedEvent(JsonNode payload) {}
