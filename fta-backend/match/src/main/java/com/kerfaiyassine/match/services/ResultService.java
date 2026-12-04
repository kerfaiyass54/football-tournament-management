package com.kerfaiyassine.match.services;
import com.kerfaiyassine.match.entities.*;import com.kerfaiyassine.match.events.MatchResultEvent;import com.kerfaiyassine.match.repositories.ResultRepository;
import com.kerfaiyassine.match.repositories.ParticipationRepository;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;import lombok.RequiredArgsConstructor;import org.springframework.kafka.core.KafkaTemplate;import org.springframework.stereotype.Service;import java.util.*;
@Service @RequiredArgsConstructor
public class ResultService {
 private final ResultRepository results;private final ParticipationRepository participations;private final MongoTemplate mongoTemplate;private final KafkaTemplate<String,MatchResultEvent> kafka;
 public Result save(Result r){Match match=mongoTemplate.findById(r.getMatchId(),Match.class);if(match==null)throw new IllegalArgumentException("Match not found: "+r.getMatchId());if(r.getHomeTeamId().equals(r.getAwayTeamId()))throw new IllegalArgumentException("A team cannot play against itself");r.setWinnerTeamId(r.getHomeGoals().equals(r.getAwayGoals())?null:(r.getHomeGoals()>r.getAwayGoals()?r.getHomeTeamId():r.getAwayTeamId()));Result saved=results.save(r);mongoTemplate.updateFirst(Query.query(Criteria.where("_id").is(r.getMatchId())),Update.update("resultId",saved.getId()),Match.class);kafka.send("match.result.recorded",r.getTournamentId(),new MatchResultEvent(saved.getId(),r.getTournamentId(),r.getMatchId(),r.getHomeTeamId(),r.getAwayTeamId(),r.getHomeGoals(),r.getAwayGoals(),r.getWinnerTeamId()));return saved;}
 public List<Result> tournament(String id){return results.findByTournamentIdOrderByIdAsc(id);}public List<Result> team(String id){return results.findByHomeTeamIdOrAwayTeamIdOrderByIdDesc(id,id);}
 public Participation add(Participation p){if(p.getMatchId()==null||p.getPlayerId()==null)throw new IllegalArgumentException("matchId and playerId are required");return participations.save(p);}
 public List<Participation> matchPlayers(String id){return participations.findByMatchId(id);}public List<Participation> playerStats(String id){return participations.findByPlayerIdOrderByMatchIdDesc(id);}
}