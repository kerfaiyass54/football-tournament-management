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
