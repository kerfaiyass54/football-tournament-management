package com.kerfaiyassine.match.services;
import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.match.dtos.MatchParticipationDetailsResponse;
import com.kerfaiyassine.match.repositories.ParticipationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import java.util.List;
@Service @RequiredArgsConstructor
public class MatchParticipationQueryService {
 private final ParticipationRepository participations; private final RestClient.Builder clients;
 @Value("${services.player.url:http://localhost:8051}") private String playerUrl;
 public List<MatchParticipationDetailsResponse> byMatch(String matchId) {
  return participations.findByMatchId(matchId).stream().map(row ->
   new MatchParticipationDetailsResponse(row.getId(), playerName(row.getPlayerId()),
    row.getMinutesPlayed(),row.getRating(),row.getCards()==null?List.of():List.copyOf(row.getCards()),
    row.getGoals(),row.getAssists())).toList();
 }
 private String playerName(String playerId) {
  if(playerId==null||playerId.isBlank()) return "Player unavailable";
  try { JsonNode player=clients.build().get().uri(playerUrl+"/player/{id}",playerId).retrieve().body(JsonNode.class);
   String name=player==null?"":player.path("name").asText(); return name.isBlank()?"Player unavailable":name;
  } catch(Exception ignored) { return "Player unavailable"; }
 }
}
