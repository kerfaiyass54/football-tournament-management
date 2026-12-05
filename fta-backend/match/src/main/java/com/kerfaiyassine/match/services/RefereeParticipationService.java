package com.kerfaiyassine.match.services;
import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.match.dtos.RefereeParticipationRequest;
import com.kerfaiyassine.match.entities.*;
import com.kerfaiyassine.match.repositories.MatchRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;

@Service @RequiredArgsConstructor
public class RefereeParticipationService {
 private final MatchRepository matches; private final ResultService results; private final RestClient.Builder clients;
 @Value("${services.player.url:http://localhost:8051}") private String playerUrl;

 public Participation save(String matchId,RefereeParticipationRequest request){
  return saveAll(matchId,List.of(request)).get(0);
 }

 public List<Participation> saveAll(String matchId,List<RefereeParticipationRequest> requests){
  if(requests==null||requests.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"At least one participation is required");
  Match match=matches.findById(matchId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Match not found"));
  String refereeId=requests.get(0).refereeId();
  if(!requests.stream().allMatch(r->refereeId.equals(r.refereeId()))||!refereeId.equals(match.getRefereeId()))
   throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Only the assigned referee can submit player participations");
  if(match.getStatus()!=MatchStatus.IN_PROGRESS&&match.getStatus()!=MatchStatus.COMPLETED)
   throw new ResponseStatusException(HttpStatus.CONFLICT,"Participations can only be recorded during or after the match");
  Set<String> playerIds=new HashSet<>();
  List<Participation> existing=results.matchPlayers(matchId);
  for(RefereeParticipationRequest request:requests){
   if(!playerIds.add(request.playerId())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Duplicate player in participation batch");
   if(existing.stream().anyMatch(p->request.playerId().equals(p.getPlayerId())))
    throw new ResponseStatusException(HttpStatus.CONFLICT,"A participation record already exists for one of the selected players");
   validatePlayerTeam(request.playerId(),match);
  }
  List<Participation> saved=new ArrayList<>();
  for(RefereeParticipationRequest request:requests){
   Participation p=Participation.builder().matchId(matchId).playerId(request.playerId())
    .minutesPlayed(request.minutesPlayed()).rating(request.rating()).cards(request.cards())
    .goals(request.goals()).assists(request.assists()).build();
   saved.add(results.add(p));
  }
  return List.copyOf(saved);
 }

 private void validatePlayerTeam(String playerId,Match match){
  try{
   JsonNode player=clients.build().get().uri(playerUrl+"/player/{id}",playerId).retrieve().body(JsonNode.class);
   String teamId=player==null?"":player.path("teamId").asText();
   if(!match.getHomeTeamId().equals(teamId)&&!match.getAwayTeamId().equals(teamId))
    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Player does not belong to either team in this match");
  }catch(ResponseStatusException e){throw e;}catch(Exception e){throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Player service could not verify the participant",e);}
 }
}
