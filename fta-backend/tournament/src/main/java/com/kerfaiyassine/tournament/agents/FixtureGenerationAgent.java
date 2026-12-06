package com.kerfaiyassine.tournament.agents;

import java.time.*;
import java.util.*;
import org.springframework.stereotype.Component;

@Component
public class FixtureGenerationAgent {
    public record Fixture(
            String homeTeamId,
            String awayTeamId,
            String round,
            int matchNumber,
            LocalDate date,
            LocalTime time,
            String refereeId,
            String stadiumId) {}

    public List<Fixture> groupFixtures(
            List<List<String>> groups, LocalDate start, List<String> referees, List<String> stadiums) {
        List<Fixture> out = new ArrayList<>();
        int number = 1;
        int maxMatchesPerRound =
                groups.stream().mapToInt(g -> (g.size() + 1) / 2).max().orElse(1);
        int daysPerRound = Math.max(1, (int) Math.ceil(maxMatchesPerRound / 4.0));
        for (int groupIndex = 0; groupIndex < groups.size(); groupIndex++) {
            List<String> rotation = new ArrayList<>(groups.get(groupIndex));
            if (rotation.size() % 2 == 1) rotation.add("BYE");
            int count = rotation.size();
            for (int round = 0; round < count - 1; round++) {
                for (int slot = 0; slot < count / 2; slot++) {
                    String home = rotation.get(slot), away = rotation.get(count - 1 - slot);
                    if (!"BYE".equals(home) && !"BYE".equals(away)) {
                        LocalDate date = start.plusDays((long) round * groups.size() * daysPerRound
                                + (long) groupIndex * daysPerRound
                                + (slot / 4));
                        LocalTime time = LocalTime.of(15 + (slot % 4) * 2, 0);
                        out.add(fixture(
                                home,
                                away,
                                "GROUP-" + (groupIndex + 1) + "-R" + (round + 1),
                                number++,
                                date,
                                time,
                                referees,
                                stadiums));
                    }
                }
                String last = rotation.remove(count - 1);
                rotation.add(1, last);
            }
        }
        return out;
    }

    public List<Fixture> knockoutBracket(
            int qualifiers, LocalDate start, int firstNo, List<String> refs, List<String> grounds) {
        if (qualifiers < 2 || (qualifiers & (qualifiers - 1)) != 0)
            throw new IllegalArgumentException("Knockout qualifiers must be a power of two");
        List<Fixture> out = new ArrayList<>();
        int nextNo = firstNo, roundMatches = qualifiers / 2, round = 1;
        List<String> previous = new ArrayList<>();
        for (int i = 0; i < roundMatches; i++) {
            String a = "QUALIFIER_" + (2 * i + 1), b = "QUALIFIER_" + (2 * i + 2);
            Fixture f = fixture(
                    a,
                    b,
                    "KNOCKOUT-R" + round,
                    nextNo++,
                    start.plusDays(i / 4),
                    LocalTime.of(15 + (i % 4) * 2, 0),
                    refs,
                    grounds);
            out.add(f);
            previous.add("WINNER_OF_" + f.matchNumber());
        }
        long roundDayOffset = (long) Math.ceil(roundMatches / 4.0);
        while (previous.size() > 1) {
            round++;
            List<String> winners = new ArrayList<>();
            int matchesThisRound = previous.size() / 2;
            for (int i = 0; i < matchesThisRound; i++) {
                Fixture f = fixture(
                        previous.get(2 * i),
                        previous.get(2 * i + 1),
                        "KNOCKOUT-R" + round,
                        nextNo++,
                        start.plusDays(roundDayOffset + i / 4),
                        LocalTime.of(15 + (i % 4) * 2, 0),
                        refs,
                        grounds);
                out.add(f);
                winners.add("WINNER_OF_" + f.matchNumber());
            }
            roundDayOffset += Math.max(1, (long) Math.ceil(matchesThisRound / 4.0));
            previous = winners;
        }
        return out;
    }

    private Fixture fixture(
            String a,
            String b,
            String round,
            int no,
            LocalDate date,
            LocalTime time,
            List<String> refs,
            List<String> grounds) {
        return new Fixture(a, b, round, no, date, time, pick(refs, no), pick(grounds, no));
    }

    private String pick(List<String> values, int n) {
        return values == null || values.isEmpty() ? null : values.get((n - 1) % values.size());
    }
}
