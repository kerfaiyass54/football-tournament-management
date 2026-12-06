package com.kerfaiyassine.tournament.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.tournament.agents.FixtureGenerationAgent;
import com.kerfaiyassine.tournament.agents.TeamDistributionAgent;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class TournamentOrchestrator {
    private final TeamDistributionAgent distributionAgent;
    private final FixtureGenerationAgent fixtureAgent;
    private final KafkaDrawAgentClient drawAgentClient;
    private final TournamentFixtureEventPublisher fixtureEventPublisher;
    private final RestClient.Builder clients;

    @Value("${services.tournament.url:http://localhost:8056}")
    private String tournamentUrl;

    @Value("${services.match.url:http://localhost:8057}")
    private String matchUrl;

    @Value("${services.referee.url:http://localhost:8100}")
    private String refereeUrl;

    @Value("${services.team.url:http://localhost:8054}")
    private String teamUrl;

    @Value("${app.draw-agent.enabled:true}")
    private boolean drawAgentEnabled;

    public Map<String, Object> generate(
            String tournamentId, int groups, int knockoutQualifiers, List<String> stadiumIds) {
        JsonNode tournament = clients.baseUrl(tournamentUrl)
                .build()
                .get()
                .uri("/tournaments/{id}", tournamentId)
                .retrieve()
                .body(JsonNode.class);
        if (tournament == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Tournament not found");
        }

        List<String> teamIds = new ArrayList<>();
        tournament.path("teamIds").forEach(node -> teamIds.add(node.asText()));
        if (teamIds.size() < 2) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "At least two registered teams are required");
        }
        if (groups < 1 || groups > teamIds.size() / 2) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Each group must contain at least two teams");
        }
        if (stadiumIds == null || stadiumIds.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "At least one stadium must be assigned");
        }

        List<String> referees = loadReferees();
        if (referees.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "No referees are available for fixture assignment");
        }
        LocalDate startDate = LocalDate.parse(tournament.path("dateStart").asText());

        List<List<String>> distributed;
        List<FixtureGenerationAgent.Fixture> fixtures;
        if (drawAgentEnabled) {
            JsonNode draw = drawAgentClient.generate(
                    tournamentId, buildDrawRequest(tournamentId, teamIds, groups, startDate, referees, stadiumIds));
            distributed = readGroups(draw.path("groups"));
            fixtures = readFixtures(draw.path("fixtures"));
            if (fixtures.isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Draw agent returned no group fixtures");
            }
        } else {
            distributed = distributionAgent.distribute(teamIds, groups);
            fixtures = fixtureAgent.groupFixtures(distributed, startDate, referees, stadiumIds);
        }

        clients.baseUrl(tournamentUrl)
                .build()
                .post()
                .uri("/tournaments/{id}/groups", tournamentId)
                .body(distributed)
                .retrieve()
                .toBodilessEntity();

        List<FixtureGenerationAgent.Fixture> allFixtures = new ArrayList<>(fixtures);
        if (knockoutQualifiers > 0) {
            LocalDate lastGroupDate = fixtures.stream()
                    .map(FixtureGenerationAgent.Fixture::date)
                    .max(LocalDate::compareTo)
                    .orElse(startDate);
            allFixtures.addAll(fixtureAgent.knockoutBracket(
                    knockoutQualifiers, lastGroupDate.plusDays(3), fixtures.size() + 1, referees, stadiumIds));
        }

        JsonNode existingMatches = clients.baseUrl(matchUrl).build()
                .get().uri("/matches/tournament/{id}", tournamentId).retrieve().body(JsonNode.class);
        int baselineCount = existingMatches != null && existingMatches.isArray() ? existingMatches.size() : 0;
        long missingFixtures = allFixtures.stream().filter(fixture -> {
            if (existingMatches == null || !existingMatches.isArray()) return true;
            for (JsonNode existing : existingMatches) {
                if (fixture.round().equals(existing.path("round").asText())
                        && Objects.equals(fixture.matchNumber(), existing.path("matchNumber").isNumber()
                                ? existing.path("matchNumber").asInt() : null)) return false;
            }
            return true;
        }).count();
        int expectedCount = baselineCount + (int) missingFixtures;
        fixtureEventPublisher.publish(tournamentId, allFixtures);
        List<JsonNode> savedMatches = awaitGeneratedMatches(tournamentId, expectedCount);

        return Map.of(
                "tournamentId", tournamentId,
                "groups", distributed,
                "createdMatches", savedMatches,
                "drawEngine", drawAgentEnabled ? "python-kafka-agent-orchestrator" : "java-fallback-agents");
    }

    private Map<String, Object> buildDrawRequest(
            String tournamentId,
            List<String> teamIds,
            int groupCount,
            LocalDate startDate,
            List<String> refereeIds,
            List<String> stadiumIds) {
        List<Map<String, Object>> teams = new ArrayList<>();
        for (String teamId : teamIds) {
            JsonNode team = clients.baseUrl(teamUrl)
                    .build()
                    .get()
                    .uri("/team/{id}", teamId)
                    .retrieve()
                    .body(JsonNode.class);
            if (team == null) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Team details are unavailable for draw");
            }
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", teamId);
            item.put("name", team.path("name").asText(teamId));
            item.put("ranking", team.path("ranking").asInt(999999));
            teams.add(item);
        }

        Map<String, Object> request = new LinkedHashMap<>();
        request.put("teams", teams);
        request.put("groupCount", groupCount);
        request.put("format", "GROUPS");
        request.put("startDate", startDate.toString());
        request.put("daysBetweenRounds", 3);
        request.put("stadiumIds", stadiumIds);
        request.put("refereeIds", refereeIds);
        request.put("seed", Integer.toUnsignedLong(Objects.hash(tournamentId, teamIds)));
        return request;
    }

    private List<List<String>> readGroups(JsonNode groupsNode) {
        if (!groupsNode.isArray() || groupsNode.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Draw agent returned no groups");
        }
        List<List<String>> groups = new ArrayList<>();
        for (JsonNode group : groupsNode) {
            List<String> teamIds = new ArrayList<>();
            group.path("teams").forEach(team -> teamIds.add(team.path("id").asText()));
            groups.add(teamIds);
        }
        return groups;
    }

    private List<FixtureGenerationAgent.Fixture> readFixtures(JsonNode fixturesNode) {
        if (!fixturesNode.isArray()) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Draw agent returned an invalid fixture list");
        }
        List<FixtureGenerationAgent.Fixture> fixtures = new ArrayList<>();
        for (JsonNode fixture : fixturesNode) {
            fixtures.add(new FixtureGenerationAgent.Fixture(
                    fixture.path("homeTeamId").asText(),
                    fixture.path("awayTeamId").asText(),
                    fixture.path("groupName").asText() + "-R"
                            + fixture.path("roundNumber").asInt(),
                    fixture.path("matchNumber").asInt(),
                    LocalDate.parse(fixture.path("date").asText()),
                    LocalTime.parse(fixture.path("kickoffTime").asText()),
                    fixture.path("refereeId").asText(),
                    fixture.path("stadiumId").asText()));
        }
        return fixtures;
    }

    private List<JsonNode> awaitGeneratedMatches(String tournamentId, int expectedCount) {
        for (int attempt = 0; attempt < 40; attempt++) {
            JsonNode matches = clients.baseUrl(matchUrl).build()
                    .get().uri("/matches/tournament/{id}", tournamentId).retrieve().body(JsonNode.class);
            if (matches != null && matches.isArray() && matches.size() >= expectedCount) {
                List<JsonNode> result = new ArrayList<>();
                matches.forEach(result::add);
                return result;
            }
            try {
                Thread.sleep(250);
            } catch (InterruptedException exception) {
                Thread.currentThread().interrupt();
                throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                        "Waiting for Match service fixture consumption was interrupted", exception);
            }
        }
        throw new ResponseStatusException(HttpStatus.GATEWAY_TIMEOUT,
                "Match service did not consume the generated tournament fixtures in time");
    }

    private List<String> loadReferees() {
        try {
            JsonNode page = clients.baseUrl(refereeUrl)
                    .build()
                    .get()
                    .uri("/referee?page=0&size=100")
                    .retrieve()
                    .body(JsonNode.class);
            List<String> ids = new ArrayList<>();
            if (page != null && page.path("content").isArray()) {
                page.path("content").forEach(item -> ids.add(item.path("id").asText()));
            }
            return ids.stream().filter(id -> id != null && !id.isBlank()).toList();
        } catch (Exception exception) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "Referee service could not provide available referees", exception);
        }
    }

    public List<String> seedKnockout(String tournamentId, int teamsPerGroup) {
        JsonNode tournament = clients.baseUrl(tournamentUrl)
                .build()
                .get()
                .uri("/tournaments/{id}", tournamentId)
                .retrieve()
                .body(JsonNode.class);
        JsonNode standings = clients.baseUrl(tournamentUrl)
                .build()
                .get()
                .uri("/tournaments/{id}/standings", tournamentId)
                .retrieve()
                .body(JsonNode.class);
        Map<String, List<JsonNode>> grouped = new LinkedHashMap<>();
        if (standings != null && standings.isArray()) {
            for (JsonNode row : standings) {
                grouped.computeIfAbsent(row.path("groupId").asText(), key -> new ArrayList<>())
                        .add(row);
            }
        }
        List<String> qualifiers = new ArrayList<>();
        for (List<JsonNode> group : grouped.values()) {
            group.sort(Comparator.comparingInt(row -> row.path("ranking").asInt(Integer.MAX_VALUE)));
            for (int index = 0; index < Math.min(teamsPerGroup, group.size()); index++) {
                qualifiers.add(group.get(index).path("teamId").asText());
            }
        }
        if (qualifiers.size() < 2 || (qualifiers.size() & (qualifiers.size() - 1)) != 0) {
            throw new IllegalStateException(
                    "The selected group qualifiers must produce a power-of-two knockout bracket");
        }
        JsonNode matches = clients.baseUrl(matchUrl)
                .build()
                .get()
                .uri("/matches/tournament/{id}", tournamentId)
                .retrieve()
                .body(JsonNode.class);
        int slot = 0;
        if (matches != null && matches.isArray()) {
            for (JsonNode match : matches) {
                if (!"KNOCKOUT-R1".equals(match.path("round").asText())) continue;
                String home = match.path("homeTeamId").asText();
                String away = match.path("awayTeamId").asText();
                Map<String, Object> update = new HashMap<>();
                match.fields().forEachRemaining(entry -> update.put(entry.getKey(), entry.getValue()));
                boolean changed = false;
                if (home.startsWith("QUALIFIER_")) {
                    if (slot >= qualifiers.size()) throw new IllegalStateException("Not enough qualified teams");
                    update.put("homeTeamId", qualifiers.get(slot++));
                    changed = true;
                }
                if (away.startsWith("QUALIFIER_")) {
                    if (slot >= qualifiers.size()) throw new IllegalStateException("Not enough qualified teams");
                    update.put("awayTeamId", qualifiers.get(slot++));
                    changed = true;
                }
                if (changed) {
                    clients.baseUrl(matchUrl)
                            .build()
                            .put()
                            .uri("/matches/{id}", match.path("id").asText())
                            .body(update)
                            .retrieve()
                            .toBodilessEntity();
                }
            }
        }
        if (slot != qualifiers.size()) {
            throw new IllegalStateException("Generated knockout bracket does not have a slot for every qualifier");
        }
        return qualifiers;
    }

    public JsonNode advanceWinner(String tournamentId, int completedMatchNumber, String winnerTeamId) {
        JsonNode all = clients.baseUrl(matchUrl)
                .build()
                .get()
                .uri("/matches/tournament/{id}", tournamentId)
                .retrieve()
                .body(JsonNode.class);
        if (all != null && all.isArray()) {
            for (JsonNode next : all) {
                String home = next.path("homeTeamId").asText();
                String away = next.path("awayTeamId").asText();
                String token = "WINNER_OF_" + completedMatchNumber;
                if (token.equals(home) || token.equals(away)) {
                    Map<String, Object> update = new HashMap<>();
                    next.fields().forEachRemaining(entry -> update.put(entry.getKey(), entry.getValue()));
                    update.put(token.equals(home) ? "homeTeamId" : "awayTeamId", winnerTeamId);
                    return clients.baseUrl(matchUrl)
                            .build()
                            .put()
                            .uri("/matches/{id}", next.path("id").asText())
                            .body(update)
                            .retrieve()
                            .body(JsonNode.class);
                }
            }
        }
        throw new IllegalStateException("No following-round placeholder found for match " + completedMatchNumber);
    }
}
