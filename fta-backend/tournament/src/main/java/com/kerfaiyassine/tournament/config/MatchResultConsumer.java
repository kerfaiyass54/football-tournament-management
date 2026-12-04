package com.kerfaiyassine.tournament.config;
import com.kerfaiyassine.tournament.entities.*;import com.kerfaiyassine.tournament.events.MatchResultEvent;import com.kerfaiyassine.tournament.repositories.*;import lombok.RequiredArgsConstructor;import org.springframework.kafka.annotation.KafkaListener;import org.springframework.stereotype.Component;import java.util.*;
@Component @RequiredArgsConstructor public class MatchResultConsumer {
 private final TournamentRepository tournaments;private final GroupIncludeRepository inclusions;
 @KafkaListener(topics="match.result.recorded",groupId="tournament-standings") public void update(MatchResultEvent e){
  Tournament t=tournaments.findById(e.tournamentId()).orElse(null);if(t==null||t.getGroupIds()==null)return;
  for(String team:List.of(e.homeTeamId(),e.awayTeamId())){GroupInclude row=inclusions.findByTeamIdAndGroupIdIn(team,t.getGroupIds()).orElse(null);if(row==null)continue;int points=e.homeGoals()==e.awayGoals()?1:(team.equals(e.winnerTeamId())?3:0);row.setPoints(row.getPoints()+points);inclusions.save(row);}
  List<GroupInclude> rows=inclusions.findByGroupIdIn(t.getGroupIds());Map<String,List<GroupInclude>> groups=new HashMap<>();for(GroupInclude r:rows)groups.computeIfAbsent(r.getGroupId(),k->new ArrayList<>()).add(r);
  groups.values().forEach(g->{g.sort(Comparator.comparing(GroupInclude::getPoints).reversed());for(int i=0;i<g.size();i++)g.get(i).setRanking(i+1);inclusions.saveAll(g);});
 }
}