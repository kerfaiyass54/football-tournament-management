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

@Service @RequiredArgsConstructor
public class RefereeParticipationService {
 private final MatchRepository matches; private final ResultService results; private final RestClient.Builder clients;
 @Value("${services.player.url:http://localhost:8051}") private String playerUrl;
 public Participation save(String matchId,RefereeParticipationRequest request){
  Match match=matches.findById(matchId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Match not found"));
  if(!request.refereeId().equals(match.getRefereeId())) throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Only the assigned referee can submit player participations");
  if(match.getStatus()!=MatchStatus.IN_PROGRESS&&match.getStatus()!=MatchStatus.COMPLETED) throw new ResponseStatusException(HttpStatus.CONFLICT,"Participations can only be recorded during or after the match");
  try{
   JsonNode player=clients.build().get().uri(playerUrl+"/player/{id}",request.playerId()).retrieve().body(JsonNode.class);
   String teamId=player==null?"":player.path("teamId").asText();
   if(!match.getHomeTeamId().equals(teamId)&&!match.getAwayTeamId().equals(teamId)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Player does not belong to either team in this match");
  }catch(ResponseStatusException e){throw e;}catch(Exception e){throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Player service could not verify the participant",e);}
  Participation p=Participation.builder().matchId(matchId).playerId(request.playerId())
   .minutesPlayed(request.minutesPlayed()).rating(request.rating()).cards(request.cards())
   .goals(request.goals()).assists(request.assists()).build();
  return results.add(p);
 }
}
