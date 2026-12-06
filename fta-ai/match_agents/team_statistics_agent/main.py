import json
import logging
import os
import threading
import time
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI
from kafka import KafkaConsumer
from pymongo import ASCENDING, MongoClient

from team_statistics_logic import aggregate_team_events

logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))
log = logging.getLogger(__name__)
client = MongoClient(os.getenv("MONGODB_URI", "mongodb://localhost:27017"), serverSelectionTimeoutMS=3000)
db = client[os.getenv("MONGODB_DATABASE", "football_match_ai")]
stats = db["match_team_statistics"]
event_ledger = db["team_statistics_events"]
inbox = db["processed_events"]
event_ledger.create_index([("matchId", ASCENDING), ("teamId", ASCENDING), ("eventId", ASCENDING)], unique=True)
inbox.create_index([("agent", ASCENDING), ("eventId", ASCENDING)], unique=True)
stop = threading.Event()


def consume():
    while not stop.is_set():
        consumer = None
        try:
            consumer = KafkaConsumer(
                os.getenv("MATCH_EVENTS_TOPIC", "match.events.raw"),
                bootstrap_servers=os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092"),
                group_id="team-statistics-agent-v2",
                enable_auto_commit=False,
                auto_offset_reset="earliest",
                value_deserializer=lambda raw: json.loads(raw.decode()),
                consumer_timeout_ms=1000,
            )
            for message in consumer:
                event = message.value
                event_id = event.get("eventId")
                match_id = event.get("matchId")
                team_id = event.get("teamId")
                if not event_id or not match_id:
                    log.warning("Ignoring malformed match event without eventId/matchId")
                    consumer.commit()
                    continue
                if team_id and event.get("decision", "CONFIRMED") == "CONFIRMED":
                    event_ledger.update_one(
                        {"eventId": event_id},
                        {"$setOnInsert": {
                            "eventId": event_id, "matchId": match_id, "teamId": team_id,
                            "tournamentId": event.get("tournamentId"), "type": event.get("type"),
                            "decision": event.get("decision", "CONFIRMED"), "metadata": event.get("metadata") or {},
                        }},
                        upsert=True,
                    )
                    contributions = list(event_ledger.find({"matchId": match_id, "teamId": team_id}))
                    result = aggregate_team_events(contributions)
                    stats.replace_one(
                        {"matchId": match_id, "teamId": team_id},
                        {"matchId": match_id, "teamId": team_id, "tournamentId": event.get("tournamentId"),
                         **result, "lastEventId": event_id, "updatedAt": datetime.now(timezone.utc)},
                        upsert=True,
                    )
                inbox.update_one(
                    {"agent": "team-statistics-agent-v2", "eventId": event_id},
                    {"$setOnInsert": {"agent": "team-statistics-agent-v2", "eventId": event_id, "matchId": match_id, "processedAt": time.time()}},
                    upsert=True,
                )
                consumer.commit()
        except Exception:
            log.exception("Team statistics consumer failed; reconnecting")
            time.sleep(5)
        finally:
            if consumer:
                consumer.close()


@asynccontextmanager
async def lifespan(app):
    thread = threading.Thread(target=consume, daemon=True)
    thread.start()
    yield
    stop.set()
    thread.join(timeout=5)
    client.close()


app = FastAPI(title="Team Match Statistics Agent", version="2.0.0", lifespan=lifespan)


@app.get("/health")
def health():
    return {"status": "UP", "agent": "team-statistics-agent", "consumerGroup": "team-statistics-agent-v2"}


@app.get("/matches/{match_id}/statistics")
def match_stats(match_id: str):
    rows = list(stats.find({"matchId": match_id}, {"_id": 0}))
    total = sum(row.get("possessionSeconds", 0) for row in rows)
    for row in rows:
        row["possessionPercent"] = round(row.get("possessionSeconds", 0) * 100 / total, 2) if total else 0.0
    return rows


@app.get("/teams/{team_id}/statistics")
def team_stats(team_id: str):
    rows = list(stats.find({"teamId": team_id}, {"_id": 0}))
    totals = {field: sum(int(row.get(field, 0) or 0) for row in rows) for field in (
        "goals", "ownGoals", "shots", "shotsOnTarget", "saves", "fouls", "offsides",
        "corners", "yellowCards", "redCards", "completedPasses", "crosses", "tackles",
    )}
    match_ids = sorted({row.get("matchId") for row in rows if row.get("matchId")})
    matches = []
    wins = draws = losses = goals_against = 0
    possession_for = possession_total = 0.0
    for match_id in match_ids:
        match_rows = list(stats.find({"matchId": match_id}, {"_id": 0}))
        own = next((row for row in match_rows if row.get("teamId") == team_id), None)
        opponents = [row for row in match_rows if row.get("teamId") != team_id]
        if own is None or not opponents:
            continue
        for_goals = int(own.get("goals", 0) or 0)
        against_goals = sum(int(row.get("goals", 0) or 0) for row in opponents)
        goals_against += against_goals
        wins += int(for_goals > against_goals)
        draws += int(for_goals == against_goals)
        losses += int(for_goals < against_goals)
        own_possession = float(own.get("possessionSeconds", 0) or 0)
        total_possession = own_possession + sum(float(row.get("possessionSeconds", 0) or 0) for row in opponents)
        possession_for += own_possession
        possession_total += total_possession
        matches.append({"matchId": match_id, "goalsFor": for_goals, "goalsAgainst": against_goals,
                        "possessionPercent": round(own_possession * 100 / total_possession, 2) if total_possession else 0.0})
    played = len(matches)
    return {"teamId": team_id, "matchesPlayed": played, "wins": wins, "draws": draws, "losses": losses,
            "goalsFor": totals["goals"], "goalsAgainst": goals_against,
            "goalDifference": totals["goals"] - goals_against,
            "possessionPercent": round(possession_for * 100 / possession_total, 2) if possession_total else 0.0,
            "averageGoalsFor": round(totals["goals"] / played, 2) if played else 0.0,
            "averageGoalsAgainst": round(goals_against / played, 2) if played else 0.0,
            "totals": totals, "matches": matches}
