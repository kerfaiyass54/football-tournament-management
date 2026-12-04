package com.kerfaiyassine.tournament.services;
import com.fasterxml.jackson.databind.*;
import com.kerfaiyassine.tournament.agents.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import java.time.*;
import java.util.*;
@Service @RequiredArgsConstructor
public class TournamentOrchestrator {
 private final TeamDistributionAgent distributionAgent;private final FixtureGenerationAgent fixtureAgent;private final RestClient.Builder clients;
 @Value("${services.tournament.url:http://localhost:8056}") private String tournamentUrl;
 @Value("${services.match.url:http://localhost:8057}") private String matchUrl;
 @Value("${services.referee.url:http://localhost:8058}") private String refereeUrl;
 public Map<String,Object> generate(String tournamentId,int groups,int knockoutQualifiers,List<String> stadiumIds){
  JsonNode tournament=clients.baseUrl(tournamentUrl).build().get().uri("/tournaments/{id}",tournamentId).retrieve().body(JsonNode.class);
  List<String> teamIds=new ArrayList<>();tournament.path("teamIds").forEach(n->teamIds.add(n.asText()));
  List<List<String>> distributed=distributionAgent.distribute(teamIds,groups);
  clients.baseUrl(tournamentUrl).build().post().uri("/tournaments/{id}/groups",tournamentId).body(distributed).retrieve().toBodilessEntity();
  List<String> refs=loadReferees();LocalDate start=LocalDate.parse(tournament.path("dateStart").asText());
  List<FixtureGenerationAgent.Fixture> fixtures=new ArrayList<>(fixtureAgent.groupFixtures(distributed,start,refs,stadiumIds));
  if(knockoutQualifiers>0)fixtures.addAll(fixtureAgent.knockoutBracket(knockoutQualifiers,start,fixtures.size()+1,refs,stadiumIds));
  List<JsonNode> saved=new ArrayList<>();
  for(var f:fixtures){Map<String,Object> body=new HashMap<>();body.put("date",f.date());body.put("time",f.time());body.put("type","OFFICIAL");body.put("tournamentId",tournamentId);body.put("homeTeamId",f.homeTeamId());body.put("awayTeamId",f.awayTeamId());body.put("refereeId",f.refereeId());body.put("stadiumId",f.stadiumId());body.put("round",f.round());body.put("matchNumber",f.matchNumber());
   JsonNode created=clients.baseUrl(matchUrl).build().post().uri("/matches").body(body).retrieve().body(JsonNode.class);saved.add(created);
  }
  return Map.of("tournamentId",tournamentId,"groups",distributed,"createdMatches",saved);
 }
 private List<String> loadReferees(){try{JsonNode page=clients.baseUrl(refereeUrl).build().get().uri("/referee?page=0&size=100").retrieve().body(JsonNode.class);List<String> ids=new ArrayList<>();if(page!=null&&page.path("content").isArray())page.path("content").forEach(x->ids.add(x.path("id").asText()));return ids;}catch(Exception ignored){return List.of();}}
 public JsonNode advanceWinner(String tournamentId,int completedMatchNumber,String winnerTeamId){
  JsonNode all=clients.baseUrl(matchUrl).build().get().uri("/matches/tournament/{id}",tournamentId).retrieve().body(JsonNode.class);
  if(all!=null&&all.isArray())for(JsonNode next:all){String h=next.path("homeTeamId").asText(),a=next.path("awayTeamId").asText();String token="WINNER_OF_"+completedMatchNumber;
   if(token.equals(h)||token.equals(a)){Map<String,Object> update=new HashMap<>();next.fields().forEachRemaining(e->update.put(e.getKey(),e.getValue()));update.put(token.equals(h)?"homeTeamId":"awayTeamId",winnerTeamId);return clients.baseUrl(matchUrl).build().put().uri("/matches/{id}",next.path("id").asText()).body(update).retrieve().body(JsonNode.class);}
  }throw new IllegalStateException("No following-round placeholder found for match "+completedMatchNumber);
 }
}