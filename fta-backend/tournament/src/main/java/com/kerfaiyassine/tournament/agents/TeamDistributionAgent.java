package com.kerfaiyassine.tournament.agents;
import org.springframework.stereotype.Component;
import java.util.*;
@Component
public class TeamDistributionAgent {
 public List<List<String>> distribute(List<String> teamIds,int groupCount){
  if(teamIds==null||teamIds.size()<2)throw new IllegalArgumentException("At least two teams are required");
  if(groupCount<1||groupCount>teamIds.size())throw new IllegalArgumentException("Invalid group count");
  List<String> shuffled=new ArrayList<>(teamIds);Collections.shuffle(shuffled);
  List<List<String>> groups=new ArrayList<>();for(int i=0;i<groupCount;i++)groups.add(new ArrayList<>());
  for(int i=0;i<shuffled.size();i++)groups.get(i%groupCount).add(shuffled.get(i));
  return groups;
 }
}