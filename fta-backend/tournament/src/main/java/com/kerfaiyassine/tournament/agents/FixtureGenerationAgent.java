package com.kerfaiyassine.tournament.agents;
import org.springframework.stereotype.Component;
import java.time.*;
import java.util.*;
@Component
public class FixtureGenerationAgent {
 public record Fixture(String homeTeamId,String awayTeamId,String round,int matchNumber,LocalDate date,LocalTime time,String refereeId,String stadiumId){}
 public List<Fixture> groupFixtures(List<List<String>> groups,LocalDate start,List<String> referees,List<String> stadiums){
  List<Fixture> out=new ArrayList<>();int n=1;
  for(int g=0;g<groups.size();g++){List<String> teams=new ArrayList<>(groups.get(g));if(teams.size()%2==1)teams.add("BYE");int count=teams.size();
   for(int round=0;round<count-1;round++){for(int i=0;i<count/2;i++){String a=teams.get(i),b=teams.get(count-1-i);if(!"BYE".equals(a)&&!"BYE".equals(b))out.add(fixture(a,b,"GROUP-"+(g+1),n++,start,referees,stadiums));}String last=teams.remove(count-1);teams.add(1,last);}
  }return out;
 }
 public List<Fixture> knockoutBracket(int qualifiers,LocalDate start,int firstNo,List<String> refs,List<String> grounds){
  if(qualifiers<2||(qualifiers&(qualifiers-1))!=0)throw new IllegalArgumentException("Knockout qualifiers must be a power of two");
  List<Fixture> out=new ArrayList<>();int nextNo=firstNo,roundMatches=qualifiers/2,round=1;
  List<String> previous=new ArrayList<>();
  for(int i=0;i<roundMatches;i++){String a="QUALIFIER_"+(2*i+1),b="QUALIFIER_"+(2*i+2);Fixture f=fixture(a,b,"KNOCKOUT-R"+round,nextNo++,start,refs,grounds);out.add(f);previous.add("WINNER_OF_"+f.matchNumber());}
  while(previous.size()>1){round++;List<String> winners=new ArrayList<>();for(int i=0;i<previous.size();i+=2){Fixture f=fixture(previous.get(i),previous.get(i+1),"KNOCKOUT-R"+round,nextNo++,start,refs,grounds);out.add(f);winners.add("WINNER_OF_"+f.matchNumber());}previous=winners;}
  return out;
 }
 private Fixture fixture(String a,String b,String round,int no,LocalDate start,List<String> refs,List<String> grounds){return new Fixture(a,b,round,no,start.plusDays((no-1)/4),LocalTime.of(15+(no-1)%4,0),pick(refs,no),pick(grounds,no));}
 private String pick(List<String> values,int n){return values==null||values.isEmpty()?null:values.get((n-1)%values.size());}
}