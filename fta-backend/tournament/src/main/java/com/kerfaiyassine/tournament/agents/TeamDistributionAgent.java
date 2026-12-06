package com.kerfaiyassine.tournament.agents;

import java.util.*;
import org.springframework.stereotype.Component;

@Component
public class TeamDistributionAgent {
    public record SeededTeam(String teamId, Integer ranking) {}

    public List<List<String>> distribute(List<String> teamIds, int groupCount) {
        return distributeSeeded(
                teamIds.stream().map(id -> new SeededTeam(id, null)).toList(), groupCount);
    }

    public List<List<String>> distributeSeeded(List<SeededTeam> teams, int groupCount) {
        if (teams == null || teams.size() < 2) throw new IllegalArgumentException("At least two teams are required");
        if (groupCount < 1 || groupCount > teams.size()) throw new IllegalArgumentException("Invalid group count");
        List<SeededTeam> ordered = new ArrayList<>(teams);
        ordered.sort(Comparator.comparing(SeededTeam::ranking, Comparator.nullsLast(Integer::compareTo))
                .thenComparing(SeededTeam::teamId));
        List<List<String>> groups = new ArrayList<>();
        for (int i = 0; i < groupCount; i++) groups.add(new ArrayList<>());
        for (int start = 0, pot = 0; start < ordered.size(); start += groupCount, pot++) {
            List<SeededTeam> drawPot =
                    new ArrayList<>(ordered.subList(start, Math.min(start + groupCount, ordered.size())));
            Collections.shuffle(drawPot);
            for (int i = 0; i < drawPot.size(); i++) {
                int groupIndex = (pot % 2 == 0) ? i : groupCount - 1 - i;
                groups.get(groupIndex).add(drawPot.get(i).teamId());
            }
        }
        return groups;
    }
}
