from datetime import datetime, timezone

from app.schemas import MatchEvent, MatchParticipationEvent


def test_match_event_accepts_match_service_related_player_field():
    event = MatchEvent.model_validate({
        "eventId": "event-1",
        "sequence": 3,
        "matchId": "match-1",
        "tournamentId": "tournament-1",
        "homeTeamId": "team-1",
        "awayTeamId": "team-2",
        "teamId": "team-1",
        "playerId": "player-1",
        "relatedPlayerId": "player-2",
        "type": "GOAL",
        "decision": "CONFIRMED",
        "occurredAt": datetime.now(timezone.utc).isoformat(),
        "metadata": {},
    })
    assert event.relatedPlayerId == "player-2"


def test_referee_participation_is_a_supervised_training_label():
    event = MatchParticipationEvent.model_validate({
        "eventId": "participation-1:1",
        "schemaVersion": 1,
        "matchId": "match-1",
        "playerId": "player-1",
        "teamId": "team-1",
        "minutesPlayed": 87,
        "rating": 8.2,
        "goals": 1,
        "assists": 0,
        "cards": [],
    })
    assert event.minutesPlayed == 87
    assert event.rating == 8.2
