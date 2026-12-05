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
 public List<String> seedKnockout(String tournamentId,int teamsPerGroup){
  JsonNode tournament=clients.baseUrl(tournamentUrl).build().get().uri("/tournaments/{id}",tournamentId).retrieve().body(JsonNode.class);
  JsonNode standings=clients.baseUrl(tournamentUrl).build().get().uri("/tournaments/{id}/standings",tournamentId).retrieve().body(JsonNode.class);
  Map<String,List<JsonNode>> grouped=new LinkedHashMap<>();
  if(standings!=null&&standings.isArray())for(JsonNode row:standings)grouped.computeIfAbsent(row.path("groupId").asText(),k->new ArrayList<>()).add(row);
  List<String> qualifiers=new ArrayList<>();
  for(List<JsonNode> group:grouped.values()){group.sort(Comparator.comparingInt(x->x.path("ranking").asInt(Integer.MAX_VALUE)));for(int i=0;i<Math.min(teamsPerGroup,group.size());i++)qualifiers.add(group.get(i).path("teamId").asText());}
  if(qualifiers.size()<2||(qualifiers.size()&(qualifiers.size()-1))!=0)throw new IllegalStateException("The selected group qualifiers must produce a power-of-two knockout bracket");
  JsonNode matches=clients.baseUrl(matchUrl).build().get().uri("/matches/tournament/{id}",tournamentId).retrieve().body(JsonNode.class);int slot=0;
  if(matches!=null&&matches.isArray())for(JsonNode match:matches){if(!"KNOCKOUT-R1".equals(match.path("round").asText()))continue;String home=match.path("homeTeamId").asText(),away=match.path("awayTeamId").asText();Map<String,Object> update=new HashMap<>();match.fields().forEachRemaining(e->update.put(e.getKey(),e.getValue()));boolean changed=false;
   if(home.startsWith("QUALIFIER_")){if(slot>=qualifiers.size())throw new IllegalStateException("Not enough qualified teams");update.put("homeTeamId",qualifiers.get(slot++));changed=true;}
   if(away.startsWith("QUALIFIER_")){if(slot>=qualifiers.size())throw new IllegalStateException("Not enough qualified teams");update.put("awayTeamId",qualifiers.get(slot++));changed=true;}
   if(changed)clients.baseUrl(matchUrl).build().put().uri("/matches/{id}",match.path("id").asText()).body(update).retrieve().toBodilessEntity();
  }
  if(slot!=qualifiers.size())throw new IllegalStateException("Generated knockout bracket does not have a slot for every qualifier");
  return qualifiers;
 }
 public JsonNode advanceWinner(String tournamentId,int completedMatchNumber,String winnerTeamId){
  JsonNode all=clients.baseUrl(matchUrl).build().get().uri("/matches/tournament/{id}",tournamentId).retrieve().body(JsonNode.class);
  if(all!=null&&all.isArray())for(JsonNode next:all){String h=next.path("homeTeamId").asText(),a=next.path("awayTeamId").asText();String token="WINNER_OF_"+completedMatchNumber;
   if(token.equals(h)||token.equals(a)){Map<String,Object> update=new HashMap<>();next.fields().forEachRemaining(e->update.put(e.getKey(),e.getValue()));update.put(token.equals(h)?"homeTeamId":"awayTeamId",winnerTeamId);return clients.baseUrl(matchUrl).build().put().uri("/matches/{id}",next.path("id").asText()).body(update).retrieve().body(JsonNode.class);}
  }throw new IllegalStateException("No following-round placeholder found for match "+completedMatchNumber);
 }
}