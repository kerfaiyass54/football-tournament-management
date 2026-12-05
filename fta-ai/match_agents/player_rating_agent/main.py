import json, logging, os, threading, time
from datetime import datetime, timezone
from contextlib import asynccontextmanager
from fastapi import FastAPI
from kafka import KafkaConsumer
from pymongo import MongoClient, ASCENDING

logging.basicConfig(level=os.getenv("LOG_LEVEL","INFO"))
db=MongoClient(os.getenv("MONGODB_URI","mongodb://localhost:27017"),serverSelectionTimeoutMS=3000)[os.getenv("MONGODB_DATABASE","football_match_ai")]
ratings=db["player_match_ratings"]; inbox=db["processed_events"]
inbox.create_index([("agent",ASCENDING),("eventId",ASCENDING)],unique=True)
WEIGHTS={"GOAL":1.8,"OWN_GOAL":-1.5,"SHOT_ON_TARGET":.25,"SHOT":.10,"SAVE":.45,"PASS_COMPLETED":.03,"CROSS":.08,"TACKLE":.12,"FOUL":-.12,"YELLOW_CARD":-.45,"RED_CARD":-1.2}
stop=threading.Event()
def consume():
 while not stop.is_set():
  consumer=None
  try:
   consumer=KafkaConsumer(os.getenv("MATCH_EVENTS_TOPIC","match.events.raw"),bootstrap_servers=os.getenv("KAFKA_BOOTSTRAP_SERVERS","localhost:9092"),group_id="player-rating-agent-v1",enable_auto_commit=False,auto_offset_reset="earliest",value_deserializer=lambda x:json.loads(x.decode()),consumer_timeout_ms=1000)
   for e in consumer:
    event=e.value; eid=event["eventId"]; pid=event.get("playerId")
    if inbox.find_one({"agent":"player-rating-agent-v1","eventId":eid}):
     consumer.commit(); continue
    if pid and event.get("decision","CONFIRMED")=="CONFIRMED":
     key={"matchId":event["matchId"],"playerId":pid}
     current=ratings.find_one(key) or {"matchId":event["matchId"],"playerId":pid,"rating":6.0,"events":0,"positiveContributions":0,"negativeContributions":0}
     delta=WEIGHTS.get(event["type"],0.0)
     current["rating"]=round(max(1.0,min(10.0,current["rating"]+delta)),2); current["events"]+=1
     if delta>0: current["positiveContributions"]+=1
     if delta<0: current["negativeContributions"]+=1
     current.update(lastEventId=eid,updatedAt=datetime.now(timezone.utc))
     ratings.replace_one(key,current,upsert=True)
    inbox.insert_one({"agent":"player-rating-agent-v1","eventId":eid,"matchId":event["matchId"],"processedAt":time.time()})
    consumer.commit()
  except Exception: logging.exception("Player rating consumer failed; retrying"); time.sleep(5)
  finally:
   if consumer: consumer.close()
@asynccontextmanager
async def lifespan(app):
 threading.Thread(target=consume,daemon=True).start()
 yield
 stop.set()
app=FastAPI(title="Player Rating Agent",version="1.0.0",lifespan=lifespan)
@app.get("/health")
def health(): return {"status":"UP","agent":"player-rating-agent","inputTopic":"match.events.raw"}
@app.get("/matches/{match_id}/ratings")
def match_ratings(match_id:str): return list(ratings.find({"matchId":match_id},{"_id":0}).sort("rating",-1))
@app.get("/players/{player_id}/ratings")
def player_ratings(player_id:str): return list(ratings.find({"playerId":player_id},{"_id":0}).sort("updatedAt",-1))
