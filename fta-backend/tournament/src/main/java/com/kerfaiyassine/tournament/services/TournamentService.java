package com.kerfaiyassine.tournament.services;
import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.tournament.dtos.TournamentRequest;
import com.kerfaiyassine.tournament.entities.*;
import com.kerfaiyassine.tournament.repositories.TournamentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;
@Service @RequiredArgsConstructor
public class TournamentService {
 private final TournamentRepository repository;
 private final RestClient.Builder restClientBuilder;
 @Value("${services.team.url:http://localhost:8054}") private String teamServiceUrl;
 public Tournament create(TournamentRequest r){
  if(r.dateEnd().isBefore(r.dateStart())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"End date must not precede start date");
  Tournament t=Tournament.builder().name(r.name()).type(r.type()).format(r.format()).nbrTeams(r.nbrTeams()).dateStart(r.dateStart()).dateEnd(r.dateEnd()).regulations(r.regulations()).organizerId(r.organizerId()).build();
  return repository.save(t);
 }
 public Tournament get(String id){return repository.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Tournament not found"));}
 public List<Tournament> all(){return repository.findAll();}
 public Tournament assignTeam(String id,String teamId){
  Tournament t=get(id);
  if(t.getStatus()!=TournamentStatus.DRAFT && t.getStatus()!=TournamentStatus.REGISTRATION) throw new ResponseStatusException(HttpStatus.CONFLICT,"Teams can only be assigned before tournament starts");
  if(t.getTeamIds().contains(teamId)) return t;
  if(t.getTeamIds().size()>=t.getNbrTeams()) throw new ResponseStatusException(HttpStatus.CONFLICT,"Tournament is full");
  try { restClientBuilder.baseUrl(teamServiceUrl).build().get().uri("/team/{id}",teamId).retrieve().toBodilessEntity(); }
  catch(Exception e){throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Unknown team: "+teamId);}
  t.getTeamIds().add(teamId); return repository.save(t);
 }
 public JsonNode searchTeams(String city,Integer year,String status,int page,int size){
  return restClientBuilder.baseUrl(teamServiceUrl).build().get().uri(uri->{var b=uri.path("/team/search").queryParam("page",page).queryParam("size",size);if(city!=null&&!city.isBlank())b.queryParam("city",city);if(year!=null)b.queryParam("year",year);if(status!=null&&!status.isBlank())b.queryParam("status",status);return b.build();}).retrieve().body(JsonNode.class);
 }
 public Tournament publish(String id){Tournament t=get(id);if(t.getTeamIds().size()!=t.getNbrTeams())throw new ResponseStatusException(HttpStatus.CONFLICT,"All tournament places must be filled");t.setStatus(TournamentStatus.REGISTRATION);return repository.save(t);}
}