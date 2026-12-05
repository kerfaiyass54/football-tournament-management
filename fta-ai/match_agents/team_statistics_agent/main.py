import json,logging,os,threading,time
from datetime import datetime,timezone
from contextlib import asynccontextmanager
from fastapi import FastAPI
from kafka import KafkaConsumer
from pymongo import MongoClient,ASCENDING
logging.basicConfig(level=os.getenv("LOG_LEVEL","INFO"))
db=MongoClient(os.getenv("MONGODB_URI","mongodb://localhost:27017"),serverSelectionTimeoutMS=3000)[os.getenv("MONGODB_DATABASE","football_match_ai")]
stats=db["match_team_statistics"]; inbox=db["processed_events"]
inbox.create_index([("agent",ASCENDING),("eventId",ASCENDING)],unique=True)
COUNTERS={"GOAL":"goals","OWN_GOAL":"ownGoals","SHOT":"shots","SHOT_ON_TARGET":"shotsOnTarget","SAVE":"saves","FOUL":"fouls","OFFSIDE":"offsides","CORNER":"corners","YELLOW_CARD":"yellowCards","RED_CARD":"redCards","PASS_COMPLETED":"completedPasses","CROSS":"crosses","TACKLE":"tackles"}
stop=threading.Event()
def consume():
 while not stop.is_set():
  consumer=None
  try:
   consumer=KafkaConsumer(os.getenv("MATCH_EVENTS_TOPIC","match.events.raw"),bootstrap_servers=os.getenv("KAFKA_BOOTSTRAP_SERVERS","localhost:9092"),group_id="team-statistics-agent-v1",enable_auto_commit=False,auto_offset_reset="earliest",value_deserializer=lambda x:json.loads(x.decode()),consumer_timeout_ms=1000)
   for e in consumer:
    event=e.value; eid=event["eventId"]
    if inbox.find_one({"agent":"team-statistics-agent-v1","eventId":eid}):
     consumer.commit(); continue
    team=event.get("teamId")
    if team and event.get("decision","CONFIRMED")=="CONFIRMED":
     key={"matchId":event["matchId"],"teamId":team}
     row=stats.find_one(key) or {"matchId":event["matchId"],"teamId":team,"goals":0,"ownGoals":0,"shots":0,"shotsOnTarget":0,"saves":0,"fouls":0,"offsides":0,"corners":0,"yellowCards":0,"redCards":0,"completedPasses":0,"crosses":0,"tackles":0,"possessionSeconds":0.0}
     counter=COUNTERS.get(event["type"])
     if counter: row[counter]+=1
     if event["type"]=="POSSESSION_TICK":
      seconds=float(event.get("metadata",{}).get("durationSeconds",0))
      if seconds<0 or seconds>120: raise ValueError("durationSeconds must be between 0 and 120")
      row["possessionSeconds"]=round(row["possessionSeconds"]+seconds,2)
     row.update(tournamentId=event.get("tournamentId"),lastEventId=eid,updatedAt=datetime.now(timezone.utc))
     stats.replace_one(key,row,upsert=True)
    inbox.insert_one({"agent":"team-statistics-agent-v1","eventId":eid,"matchId":event["matchId"],"processedAt":time.time()})
    consumer.commit()
  except Exception: logging.exception("Team statistics consumer failed; retrying"); time.sleep(5)
  finally:
   if consumer: consumer.close()
@asynccontextmanager
async def lifespan(app):
 threading.Thread(target=consume,daemon=True).start()
 yield
 stop.set()
app=FastAPI(title="Team Match Statistics Agent",version="1.0.0",lifespan=lifespan)
@app.get("/health")
def health(): return {"status":"UP","agent":"team-statistics-agent","inputTopic":"match.events.raw"}
@app.get("/matches/{match_id}/statistics")
def match_stats(match_id:str):
 rows=list(stats.find({"matchId":match_id},{"_id":0})); total=sum(r.get("possessionSeconds",0) for r in rows)
 for r in rows: r["possessionPercent"]=round(r.get("possessionSeconds",0)*100/total,2) if total else 0.0
 return rows


@app.get("/teams/{team_id}/statistics")
def team_stats(team_id: str):
    rows = list(stats.find({"teamId": team_id}, {"_id": 0}))
    counters = [
        "goals", "ownGoals", "shots", "shotsOnTarget", "saves", "fouls",
        "offsides", "corners", "yellowCards", "redCards", "completedPasses",
        "crosses", "tackles",
    ]
    totals = {field: sum(int(row.get(field, 0) or 0) for row in rows) for field in counters}
    match_ids = sorted({row.get("matchId") for row in rows if row.get("matchId")})
    wins = draws = losses = 0
    goals_against = 0
    possession_for = possession_total = 0.0
    per_match = []

    for match_id in match_ids:
        match_rows = list(stats.find({"matchId": match_id}, {"_id": 0}))
        own = next((row for row in match_rows if row.get("teamId") == team_id), None)
        if own is None:
            continue
        opponents = [row for row in match_rows if row.get("teamId") != team_id]
        if not opponents:
            continue
        opponent_goals = sum(int(row.get("goals", 0) or 0) for row in opponents)
        own_goals = int(own.get("goals", 0) or 0)
        goals_against += opponent_goals
        if own_goals > opponent_goals:
            wins += 1
        elif own_goals == opponent_goals:
            draws += 1
        else:
            losses += 1

        own_possession = float(own.get("possessionSeconds", 0) or 0)
        match_possession = own_possession + sum(
            float(row.get("possessionSeconds", 0) or 0) for row in opponents
        )
        possession_for += own_possession
        possession_total += match_possession
        per_match.append({
            "matchId": match_id,
            "goalsFor": own_goals,
            "goalsAgainst": opponent_goals,
            "possessionPercent": round(own_possession * 100 / match_possession, 2)
                if match_possession else 0.0,
        })

    matches_played = len(per_match)
    return {
        "teamId": team_id,
        "matchesPlayed": matches_played,
        "wins": wins,
        "draws": draws,
        "losses": losses,
        "goalsFor": totals["goals"],
        "goalsAgainst": goals_against,
        "goalDifference": totals["goals"] - goals_against,
        "possessionPercent": round(possession_for * 100 / possession_total, 2)
            if possession_total else 0.0,
        "averageGoalsFor": round(totals["goals"] / matches_played, 2)
            if matches_played else 0.0,
        "averageGoalsAgainst": round(goals_against / matches_played, 2)
            if matches_played else 0.0,
        "totals": totals,
        "matches": per_match,
    }
