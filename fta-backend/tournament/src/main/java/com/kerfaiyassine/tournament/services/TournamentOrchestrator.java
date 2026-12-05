package com.kerfaiyassine.tournament.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.tournament.agents.DrawValidationAgent;
import com.kerfaiyassine.tournament.agents.FixtureGenerationAgent;
import com.kerfaiyassine.tournament.agents.TeamDistributionAgent;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class TournamentOrchestrator {
    private final TeamDistributionAgent distributionAgent;
    private final FixtureGenerationAgent fixtureAgent;
    private final DrawValidationAgent validationAgent;
    private final RestClient.Builder clients;

    @Value("${services.tournament.url:http://localhost:8056}")
    private String tournamentUrl;
    @Value("${services.match.url:http://localhost:8057}")
    private String matchUrl;
    @Value("${services.team.url:http://localhost:8054}")
    private String teamUrl;
    @Value("${services.referee.url:http://localhost:8100}")
    private String refereeUrl;
    @Value("${services.stadium.url:http://localhost:8059}")
    private String stadiumUrl;

    public Map<String, Object> generate(String tournamentId, int groupCount, int knockoutQualifiers,
                                        List<String> requestedStadiumIds) {
        JsonNode tournament = get(tournamentUrl, "/tournaments/{id}", tournamentId);
        String status = tournament.path("status").asText("DRAFT");
        if (!"DRAFT".equals(status) && !"REGISTRATION".equals(status)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Draw can only be generated before the tournament starts");
        }

        List<String> teamIds = new ArrayList<>();
        tournament.path("teamIds").forEach(node -> teamIds.add(node.asText()));
        if (teamIds.size() != tournament.path("nbrTeams").asInt()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "All tournament places must be filled before generating the draw");
        }
        if (new HashSet<>(teamIds).size() != teamIds.size()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Tournament contains duplicate team registrations");
        }
        if (tournament.path("groupIds").isArray() && !tournament.path("groupIds").isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A group draw has already been generated");
        }
        JsonNode existingMatches = get(matchUrl, "/matches/tournament/{id}", tournamentId);
        if (existingMatches != null && existingMatches.isArray() && !existingMatches.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Fixtures already exist for this tournament");
        }
        if (groupCount < 1 || groupCount > teamIds.size() / 2) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Each group must contain at least two registered teams");
        }
        if (knockoutQualifiers != 0 && (knockoutQualifiers < 2
                || (knockoutQualifiers & (knockoutQualifiers - 1)) != 0
                || knockoutQualifiers > teamIds.size()
                || knockoutQualifiers < groupCount || knockoutQualifiers % groupCount != 0)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Knockout qualifiers must be zero or a power of two not exceeding registered teams");
        }

        List<TeamDistributionAgent.SeededTeam> seededTeams = loadTeamSeeds(teamIds);
        List<List<String>> groups = distributionAgent.distributeSeeded(seededTeams, groupCount);
        validationAgent.validateDistribution(teamIds, groups);

        List<String> referees = loadReferees();
        if (referees.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "No active referees are available for automatic fixture assignment");
        }
        List<String> stadiumIds = validateStadiums(requestedStadiumIds);
        if (stadiumIds.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Select at least one registered stadium for the draw");
        }

        LocalDate start = LocalDate.parse(tournament.path("dateStart").asText());
        List<FixtureGenerationAgent.Fixture> fixtures = new ArrayList<>(
                fixtureAgent.groupFixtures(groups, start, referees, stadiumIds));
        if (knockoutQualifiers > 0) {
            int largestGroup = groups.stream().mapToInt(List::size).max().orElse(0);
            int evenGroupSize = largestGroup % 2 == 0 ? largestGroup : largestGroup + 1;
            int groupRounds = Math.max(0, evenGroupSize - 1);
            int maxMatchesPerRound = groups.stream().mapToInt(group -> (group.size() + 1) / 2).max().orElse(1);
            int daysPerRound = Math.max(1, (int) Math.ceil(maxMatchesPerRound / 4.0));
            long groupStageDays = (long) groupRounds * groups.size() * daysPerRound;
            fixtures.addAll(fixtureAgent.knockoutBracket(knockoutQualifiers,
                    start.plusDays(groupStageDays + 1), fixtures.size() + 1, referees, stadiumIds));
        }
        validationAgent.validateFixtures(fixtures);
        LocalDate tournamentEnd = LocalDate.parse(tournament.path("dateEnd").asText());
        if (fixtures.stream().anyMatch(fixture -> fixture.date().isAfter(tournamentEnd))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Generated fixtures exceed the tournament end date; reduce groups or qualifiers");
        }

        List<JsonNode> createdMatches = new ArrayList<>();
        try {
            for (FixtureGenerationAgent.Fixture fixture : fixtures) {
                Map<String, Object> request = new LinkedHashMap<>();
                request.put("date", fixture.date());
                request.put("time", fixture.time());
                request.put("type", "OFFICIAL");
                request.put("tournamentId", tournamentId);
                request.put("homeTeamId", fixture.homeTeamId());
                request.put("awayTeamId", fixture.awayTeamId());
                request.put("refereeId", fixture.refereeId());
                request.put("stadiumId", fixture.stadiumId());
                request.put("round", fixture.round());
                request.put("matchNumber", fixture.matchNumber());
                JsonNode created = clients.build().post().uri(matchUrl + "/matches")
                        .body(request).retrieve().body(JsonNode.class);
                if (created == null || created.path("id").asText().isBlank()) {
                    throw new IllegalStateException("Match service returned no fixture identifier");
                }
                createdMatches.add(created);
            }

            clients.build().post().uri(tournamentUrl + "/tournaments/{id}/groups", tournamentId)
                    .body(groups).retrieve().toBodilessEntity();
        } catch (Exception exception) {
            cancelCreatedMatches(createdMatches);
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Tournament draw could not be completed; created fixtures were cancelled", exception);
        }

        return Map.of(
                "tournamentId", tournamentId,
                "groups", groups,
                "createdMatches", createdMatches,
                "fixtureCount", createdMatches.size(),
                "assignedReferees", referees.size(),
                "assignedStadiums", stadiumIds.size()
        );
    }

    private List<TeamDistributionAgent.SeededTeam> loadTeamSeeds(List<String> teamIds) {
        List<TeamDistributionAgent.SeededTeam> result = new ArrayList<>();
        for (String teamId : teamIds) {
            JsonNode team = get(teamUrl, "/team/{id}", teamId);
            result.add(new TeamDistributionAgent.SeededTeam(teamId,
                    team.path("ranking").isNumber() ? team.path("ranking").asInt() : null));
        }
        return result;
    }

    private List<String> loadReferees() {
        try {
            JsonNode page = clients.build().get().uri(refereeUrl + "/referee?page=0&size=100")
                    .retrieve().body(JsonNode.class);
            List<String> ids = new ArrayList<>();
            if (page != null && page.path("content").isArray()) {
                page.path("content").forEach(row -> {
                    String id = row.path("id").asText(row.path("Id").asText());
                    if (!id.isBlank()) ids.add(id);
                });
            }
            return ids;
        } catch (Exception exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Referee service is unavailable", exception);
        }
    }

    private List<String> validateStadiums(List<String> requested) {
        if (requested == null) return List.of();
        LinkedHashSet<String> unique = new LinkedHashSet<>();
        for (String id : requested) {
            if (id == null || id.isBlank()) continue;
            try {
                clients.build().get().uri(stadiumUrl + "/stadiums/{id}", id).retrieve().toBodilessEntity();
                unique.add(id);
            } catch (Exception exception) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown stadium selected for fixture generation", exception);
            }
        }
        return List.copyOf(unique);
    }

    private JsonNode get(String baseUrl, String path, String id) {
        try {
            JsonNode response = clients.build().get().uri(baseUrl + path, id).retrieve().body(JsonNode.class);
            if (response == null) throw new IllegalStateException("Empty response");
            return response;
        } catch (ResponseStatusException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "A required tournament, team or match service is unavailable", exception);
        }
    }

    private void cancelCreatedMatches(List<JsonNode> createdMatches) {
        for (JsonNode match : createdMatches) {
            String id = match.path("id").asText();
            if (id.isBlank()) continue;
            try {
                clients.build().patch()
                        .uri(matchUrl + "/matches/{id}/status?status=CANCELLED", id)
                        .retrieve().toBodilessEntity();
            } catch (Exception ignored) {
                // Compensation is best-effort; retain the original orchestration failure.
            }
        }
    }

    public List<String> seedKnockout(String tournamentId, int teamsPerGroup) {
        JsonNode tournament = get(tournamentUrl, "/tournaments/{id}", tournamentId);
        JsonNode standings = get(tournamentUrl, "/tournaments/{id}/standings", tournamentId);
        Map<String, List<JsonNode>> grouped = new LinkedHashMap<>();
        if (standings.isArray()) {
            for (JsonNode row : standings) grouped.computeIfAbsent(row.path("groupId").asText(), key -> new ArrayList<>()).add(row);
        }
        List<String> qualifiers = new ArrayList<>();
        for (List<JsonNode> group : grouped.values()) {
            group.sort(Comparator.comparingInt(row -> row.path("ranking").asInt(Integer.MAX_VALUE)));
            for (int i = 0; i < Math.min(teamsPerGroup, group.size()); i++) qualifiers.add(group.get(i).path("teamId").asText());
        }
        if (qualifiers.size() < 2 || (qualifiers.size() & (qualifiers.size() - 1)) != 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Selected group qualifiers must produce a power-of-two knockout bracket");
        }
        JsonNode matches = get(matchUrl, "/matches/tournament/{id}", tournamentId);
        int slot = 0;
        if (matches.isArray()) for (JsonNode match : matches) {
            if (!"KNOCKOUT-R1".equals(match.path("round").asText())) continue;
            String home = match.path("homeTeamId").asText();
            String away = match.path("awayTeamId").asText();
            Map<String, Object> update = new LinkedHashMap<>();
            match.fields().forEachRemaining(entry -> update.put(entry.getKey(), entry.getValue()));
            boolean changed = false;
            if (home.startsWith("QUALIFIER_")) {
                if (slot >= qualifiers.size()) throw new IllegalStateException("Not enough qualified teams");
                update.put("homeTeamId", qualifiers.get(slot++)); changed = true;
            }
            if (away.startsWith("QUALIFIER_")) {
                if (slot >= qualifiers.size()) throw new IllegalStateException("Not enough qualified teams");
                update.put("awayTeamId", qualifiers.get(slot++)); changed = true;
            }
            if (changed) clients.build().put().uri(matchUrl + "/matches/{id}", match.path("id").asText())
                    .body(update).retrieve().toBodilessEntity();
        }
        if (slot != qualifiers.size()) throw new IllegalStateException("Generated knockout bracket has no slot for every qualifier");
        return qualifiers;
    }

    public JsonNode advanceWinner(String tournamentId, int completedMatchNumber, String winnerTeamId) {
        JsonNode all = get(matchUrl, "/matches/tournament/{id}", tournamentId);
        if (all.isArray()) for (JsonNode next : all) {
            String token = "WINNER_OF_" + completedMatchNumber;
            String home = next.path("homeTeamId").asText();
            String away = next.path("awayTeamId").asText();
            if (token.equals(home) || token.equals(away)) {
                Map<String, Object> update = new LinkedHashMap<>();
                next.fields().forEachRemaining(entry -> update.put(entry.getKey(), entry.getValue()));
                update.put(token.equals(home) ? "homeTeamId" : "awayTeamId", winnerTeamId);
                return clients.build().put().uri(matchUrl + "/matches/{id}", next.path("id").asText())
                        .body(update).retrieve().body(JsonNode.class);
            }
        }
        throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                "No following-round placeholder found for match " + completedMatchNumber);
    }
}
