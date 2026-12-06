from __future__ import annotations
from dataclasses import dataclass

@dataclass(frozen=True)
class EventClassification:
    category: str
    explanation: str
    importance: str

CLASSIFICATIONS = {
    "GOAL": EventClassification("SCORING", "A goal was confirmed by the assigned referee.", "HIGH"),
    "OWN_GOAL": EventClassification("SCORING", "An own goal was confirmed by the assigned referee.", "HIGH"),
    "YELLOW_CARD": EventClassification("DISCIPLINE", "A caution was recorded.", "MEDIUM"),
    "RED_CARD": EventClassification("DISCIPLINE", "A sending-off was recorded.", "HIGH"),
    "PENALTY": EventClassification("RESTART", "A penalty decision was recorded.", "HIGH"),
    "FOUL": EventClassification("FOUL_PLAY", "A foul decision was recorded.", "LOW"),
    "SUBSTITUTION": EventClassification("SQUAD_CHANGE", "A substitution was recorded.", "MEDIUM"),
    "SHOT": EventClassification("ATTACK", "A shot event was recorded.", "LOW"),
    "SHOT_ON_TARGET": EventClassification("ATTACK", "A shot on target was recorded.", "MEDIUM"),
    "SAVE": EventClassification("GOALKEEPING", "A save was recorded.", "MEDIUM"),
    "CORNER": EventClassification("RESTART", "A corner was recorded.", "LOW"),
    "OFFSIDE": EventClassification("RESTART", "An offside decision was recorded.", "LOW"),
    "POSSESSION_TICK": EventClassification("POSSESSION", "A possession interval was recorded.", "LOW"),
    "PASS_COMPLETED": EventClassification("BUILD_UP", "A completed pass was recorded.", "LOW"),
}
def classify_event(event_type: str, decision: str) -> EventClassification:
    base = CLASSIFICATIONS.get(event_type.upper(), EventClassification("MATCH_FLOW", "A match event was recorded.", "LOW"))
    if decision != "CONFIRMED":
        return EventClassification("REVIEW", "The referee decision is not confirmed.", "LOW")
    return base
