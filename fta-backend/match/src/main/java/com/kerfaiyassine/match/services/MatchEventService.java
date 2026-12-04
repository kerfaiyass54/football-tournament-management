package com.kerfaiyassine.match.services;
import com.kerfaiyassine.match.dtos.RecordMatchEventRequest;
import com.kerfaiyassine.match.entities.*;
import com.kerfaiyassine.match.events.MatchEventMessage;
import com.kerfaiyassine.match.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import java.time.Instant;
import java.util.*;
@Service @RequiredArgsConstructor
public class MatchEventService {
 private final MatchRepository matches;
 private final MatchEventRepository events;
 private final ResultRepository results;
 private final MongoTemplate mongo;
 private final KafkaTemplate<String,Object> kafka;
 @Value("${referee.service.url:http://localhost:8084}") private String refereeUrl;
 public Match start(String matchId) {
  Match match=get(matchId);
  if(match.getStatus()!=MatchStatus.SCHEDULED) throw new ResponseStatusException(HttpStatus.CONFLICT,"Only scheduled matches can start");
  if(match.getRefereeId()==null||match.getRefereeId().isBlank()) throw new ResponseStatusException(HttpStatus.CONFLICT,"A referee must be assigned before kickoff");
  try { RestClient.create().get().uri(refereeUrl+"/referee/integrations/"+match.getRefereeId()).retrieve().toBodilessEntity(); }
  catch(Exception ex) { throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Assigned referee could not be verified by Referee service",ex); }
  match.setStatus(MatchStatus.IN_PROGRESS); return matches.save(match);
 }
 public MatchEvent record(String matchId,RecordMatchEventRequest request) {
  Match match=get(matchId);
  if(match.getStatus()!=MatchStatus.IN_PROGRESS) throw new ResponseStatusException(HttpStatus.CONFLICT,"Events can only be recorded while the match is live");
  if(!Objects.equals(match.getRefereeId(),request.refereeId())) throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Only the assigned referee can record match events");
  if(request.teamId()!=null&&!request.teamId().equals(match.getHomeTeamId())&&!request.teamId().equals(match.getAwayTeamId())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Event team must participate in this match");
  String decision=request.decision().toUpperCase(Locale.ROOT);
  if(!Set.of("CONFIRMED","REJECTED","PENDING").contains(decision)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Unsupported referee decision");
  String type=request.type().toUpperCase(Locale.ROOT);
  String period=request.period().toUpperCase(Locale.ROOT);
  String id=UUID.randomUUID().toString();
  MatchEventSequence counter=mongo.findAndModify(
   Query.query(Criteria.where("_id").is(matchId)),
   new Update().inc("sequence",1),
   FindAndModifyOptions.options().upsert(true).returnNew(true),
   MatchEventSequence.class
  );
  long sequence=counter.getSequence();
  Instant now=Instant.now();
  MatchEvent event=MatchEvent.builder().eventId(id).sequence(sequence).matchId(matchId).tournamentId(match.getTournamentId())
   .homeTeamId(match.getHomeTeamId()).awayTeamId(match.getAwayTeamId()).teamId(request.teamId())
   .playerId(request.playerId()).relatedPlayerId(request.relatedPlayerId()).type(type).period(period)
   .minute(request.minute()).addedTime(request.addedTime()).description(request.description())
   .refereeId(request.refereeId()).decision(decision).occurredAt(now)
   .metadata(request.metadata()==null?Map.of():request.metadata()).build();
  events.save(event);
  MatchEventMessage message=new MatchEventMessage(id,sequence,matchId,match.getTournamentId(),match.getHomeTeamId(),match.getAwayTeamId(),
   event.getTeamId(),event.getPlayerId(),event.getRelatedPlayerId(),type,period,event.getMinute(),event.getAddedTime(),
   event.getDescription(),event.getRefereeId(),decision,now,event.getMetadata());
  kafka.send("match.events.raw",matchId,message);
  if("FULL_TIME".equals(type)&&"CONFIRMED".equals(decision)) complete(match);
  return event;
 }
 public List<MatchEvent> events(String matchId){get(matchId);return events.findByMatchIdOrderBySequenceAsc(matchId);}
 private void complete(Match match) {
  if(results.findByMatchId(match.getId()).isPresent()) return;
  int home=0,away=0;
  for(MatchEvent e:events.findByMatchIdOrderBySequenceAsc(match.getId())) {
   if(!"CONFIRMED".equals(e.getDecision())||e.getTeamId()==null) continue;
   if("GOAL".equals(e.getType())) {if(e.getTeamId().equals(match.getHomeTeamId()))home++;else if(e.getTeamId().equals(match.getAwayTeamId()))away++;}
   if("OWN_GOAL".equals(e.getType())) {if(e.getTeamId().equals(match.getHomeTeamId()))away++;else if(e.getTeamId().equals(match.getAwayTeamId()))home++;}
  }
  String winner=home==away?null:(home>away?match.getHomeTeamId():match.getAwayTeamId());
  Result result=results.save(Result.builder().matchId(match.getId()).tournamentId(match.getTournamentId()).homeTeamId(match.getHomeTeamId())
   .awayTeamId(match.getAwayTeamId()).homeGoals(home).awayGoals(away).winnerTeamId(winner).build());
  match.setResultId(result.getId());match.setStatus(MatchStatus.COMPLETED);matches.save(match);
  kafka.send("match.result.recorded",match.getTournamentId(),new com.kerfaiyassine.match.events.MatchResultEvent(
   result.getId(),result.getTournamentId(),result.getMatchId(),result.getHomeTeamId(),result.getAwayTeamId(),home,away,winner));
 }
 private Match get(String id){return matches.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Match not found"));}
}
