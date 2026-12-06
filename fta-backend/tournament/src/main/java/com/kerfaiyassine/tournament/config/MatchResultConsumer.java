package com.kerfaiyassine.tournament.config;

import com.kerfaiyassine.tournament.entities.*;
import com.kerfaiyassine.tournament.events.MatchResultEvent;
import com.kerfaiyassine.tournament.repositories.*;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class MatchResultConsumer {
    private final TournamentRepository tournaments;
    private final GroupIncludeRepository inclusions;

    @KafkaListener(topics = "match.result.recorded", groupId = "tournament-standings")
    public void update(MatchResultEvent e) {
        Tournament t = tournaments.findById(e.tournamentId()).orElse(null);
        if (t == null || t.getGroupIds() == null) return;
        GroupInclude home = inclusions
                .findByTeamIdAndGroupIdIn(e.homeTeamId(), t.getGroupIds())
                .orElse(null);
        GroupInclude away = inclusions
                .findByTeamIdAndGroupIdIn(e.awayTeamId(), t.getGroupIds())
                .orElse(null);
        if (home == null || away == null || !Objects.equals(home.getGroupId(), away.getGroupId())) return;
        home.setGoalsFor(home.getGoalsFor() + e.homeGoals());
        home.setGoalsAgainst(home.getGoalsAgainst() + e.awayGoals());
        away.setGoalsFor(away.getGoalsFor() + e.awayGoals());
        away.setGoalsAgainst(away.getGoalsAgainst() + e.homeGoals());
        if (e.homeGoals() == e.awayGoals()) {
            home.setPoints(home.getPoints() + 1);
            away.setPoints(away.getPoints() + 1);
            home.setDraws(home.getDraws() + 1);
            away.setDraws(away.getDraws() + 1);
        } else if (e.homeGoals() > e.awayGoals()) {
            home.setPoints(home.getPoints() + 3);
            home.setWins(home.getWins() + 1);
            away.setLosses(away.getLosses() + 1);
        } else {
            away.setPoints(away.getPoints() + 3);
            away.setWins(away.getWins() + 1);
            home.setLosses(home.getLosses() + 1);
        }
        inclusions.saveAll(List.of(home, away));
        List<GroupInclude> rows = inclusions.findByGroupIdIn(t.getGroupIds());
        Map<String, List<GroupInclude>> groups = new HashMap<>();
        for (GroupInclude row : rows)
            groups.computeIfAbsent(row.getGroupId(), k -> new ArrayList<>()).add(row);
        groups.values().forEach(g -> {
            g.sort(Comparator.comparingInt(GroupInclude::getPoints)
                    .reversed()
                    .thenComparing(Comparator.comparingInt((GroupInclude x) -> x.getGoalsFor() - x.getGoalsAgainst())
                            .reversed())
                    .thenComparing(
                            Comparator.comparingInt(GroupInclude::getGoalsFor).reversed()));
            for (int i = 0; i < g.size(); i++) g.get(i).setRanking(i + 1);
            inclusions.saveAll(g);
        });
    }
}
