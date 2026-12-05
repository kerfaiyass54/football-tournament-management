package com.kerfaiyassine.manager.events;

import com.fasterxml.jackson.databind.JsonNode;

public record PlayerInjuryChangedEvent(JsonNode payload) {}
