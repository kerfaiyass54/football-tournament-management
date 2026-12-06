package com.kerfaiyassine.tournament.agents;

import java.util.*;
import org.springframework.stereotype.Component;

@Component
public class DrawValidationAgent {
    public void validateDistribution(List<String> registered, List<List<String>> groups) {
        if (groups == null || groups.isEmpty())
            throw new IllegalArgumentException("The draw must contain at least one group");
        if (groups.stream().anyMatch(group -> group == null || group.size() < 2))
            throw new IllegalArgumentException("Every group must contain at least two teams");
        Set<String> seen = new HashSet<>();
        for (List<String> group : groups)
            for (String teamId : group) {
                if (teamId == null || teamId.isBlank() || !registered.contains(teamId))
                    throw new IllegalArgumentException("The draw contains a team that is not registered");
                if (!seen.add(teamId))
                    throw new IllegalArgumentException("A registered team appears in more than one group");
            }
        if (seen.size() != registered.size())
            throw new IllegalArgumentException("Every registered team must appear exactly once in the draw");
        int min = groups.stream().mapToInt(List::size).min().orElse(0),
                max = groups.stream().mapToInt(List::size).max().orElse(0);
        if (max - min > 1) throw new IllegalArgumentException("Group sizes must be balanced");
    }

    public void validateFixtures(List<FixtureGenerationAgent.Fixture> fixtures) {
        Set<String> pairs = new HashSet<>();
        for (var fixture : fixtures) {
            if (fixture.homeTeamId() == null
                    || fixture.awayTeamId() == null
                    || fixture.homeTeamId().equals(fixture.awayTeamId()))
                throw new IllegalArgumentException("A fixture cannot contain an empty or identical team pairing");
            String first = fixture.homeTeamId().compareTo(fixture.awayTeamId()) < 0
                    ? fixture.homeTeamId()
                    : fixture.awayTeamId();
            String second = fixture.homeTeamId().compareTo(fixture.awayTeamId()) < 0
                    ? fixture.awayTeamId()
                    : fixture.homeTeamId();
            if (!pairs.add(fixture.round() + "|" + first + "|" + second))
                throw new IllegalArgumentException("Duplicate fixture detected in the generated draw");
        }
    }
}
