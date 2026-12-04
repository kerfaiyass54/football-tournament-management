package com.kerfaiyassine.match.services;
import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.match.dtos.DelayMatchRequest;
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
public class MatchService {
 private final MatchRepository repository;
 private final RestClient.Builder restClientBuilder;
 @Value("${services.ticket.url:http://localhost:8058}") private String ticketServiceUrl;
 public Match create(Match m){validate(m);m.setId(null);return repository.save(m);}
 public Match get(String id){return repository.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Match not found"));}
 public List<Match> all(){return repository.findAll();}
 public List<Match> tournament(String id){return repository.findByTournamentIdOrderByDateAscTimeAsc(id);}
 public Match update(String id,Match input){Match current=get(id);if(current.getStatus()==MatchStatus.COMPLETED)throw new ResponseStatusException(HttpStatus.CONFLICT,"Completed match cannot be changed");validate(input);current.setDate(input.getDate());current.setTime(input.getTime());current.setType(input.getType());current.setWeather(input.getWeather());current.setHomeTeamId(input.getHomeTeamId());current.setAwayTeamId(input.getAwayTeamId());current.setRefereeId(input.getRefereeId());current.setStadiumId(input.getStadiumId());current.setRound(input.getRound());current.setMatchNumber(input.getMatchNumber());return repository.save(current);}
 public Match status(String id,MatchStatus status){Match m=get(id);if(m.getStatus()==MatchStatus.COMPLETED&&status!=MatchStatus.TO_BE_REPEATED)throw new ResponseStatusException(HttpStatus.CONFLICT,"Completed match can only be marked for repetition");m.setStatus(status);return repository.save(m);}
 public Match delay(String id,DelayMatchRequest r){Match m=get(id);if(m.getStatus()==MatchStatus.COMPLETED||m.getStatus()==MatchStatus.CANCELLED)throw new ResponseStatusException(HttpStatus.CONFLICT,"Completed or cancelled matches cannot be postponed");if(m.getOriginalDate()==null){m.setOriginalDate(m.getDate());m.setOriginalTime(m.getTime());}m.setDate(r.newDate());m.setTime(r.newTime());m.setDelayReason(r.reason());m.setStatus(MatchStatus.POSTPONED);return repository.save(m);}
 public JsonNode tickets(String id){get(id);try{return restClientBuilder.baseUrl(ticketServiceUrl).build().get().uri("/tickets/match/{id}",id).retrieve().body(JsonNode.class);}catch(Exception e){throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Ticket service is unavailable");}}
 private void validate(Match m){if(m.getHomeTeamId()!=null&&m.getHomeTeamId().equals(m.getAwayTeamId()))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"A team cannot play against itself");}
}
