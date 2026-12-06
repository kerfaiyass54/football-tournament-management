package com.kerfaiyassine.team.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.kerfaiyassine.team.dto.TeamDTO;
import com.kerfaiyassine.team.dto.TeamScheduleResponse;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.Document;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
@Slf4j
public class TeamScheduleService {
    private static final String MATCH_SNAPSHOTS = "team_match_schedule_events";
    private static final String TRAINING_SNAPSHOTS = "team_training_schedule_events";
    private static final String MATCH_EVENTS = "team_match_events";

    private final TeamService teamService;
    private final RestClient.Builder restClientBuilder;
    private final MongoTemplate mongoTemplate;
    private final ObjectMapper objectMapper;

    @Value("${services.match.base-url:http://localhost:8057}")
    private String matchServiceUrl;

    @Value("${services.train.base-url:http://localhost:8040}")
    private String trainServiceUrl;

    @Value("${services.stadium.base-url:http://localhost:8059}")
    private String stadiumServiceUrl;

    @Value("${services.referee.base-url:http://localhost:8100}")
    private String refereeServiceUrl;

    public TeamScheduleResponse getSchedule(String teamId, LocalDate from, LocalDate to) {
        TeamDTO team = teamService.get(teamId);
        LocalDate rangeStart = from == null ? LocalDate.now().withDayOfMonth(1) : from;
        LocalDate rangeEnd = to == null ? rangeStart.withDayOfMonth(rangeStart.lengthOfMonth()) : to;
        if (rangeEnd.isBefore(rangeStart))
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Schedule end date must not be before start date");

        List<String> unavailable = new ArrayList<>();
        List<JsonNode> matches = fetchMatches(teamId, unavailable).stream()
                .filter(item -> inRange(item.path("date").asText(), rangeStart, rangeEnd))
                .map(item -> enrichMatch(item, unavailable))
                .toList();
        List<JsonNode> trainings = fetchTrainings(teamId, unavailable).stream()
                .filter(item -> inRange(item.path("date").asText(), rangeStart, rangeEnd))
                .map(item -> enrichTraining(item, unavailable))
                .toList();

        Set<String> completedMatchIds = matches.stream()
                .filter(item -> "COMPLETED".equalsIgnoreCase(item.path("status").asText()))
                .map(item -> item.path("id").asText())
                .filter(id -> !id.isBlank())
                .collect(Collectors.toSet());

        List<JsonNode> finishedEvents = completedMatchIds.isEmpty()
                ? List.of()
                : mongoTemplate
                        .find(
                                Query.query(Criteria.where("matchId").in(completedMatchIds)),
                                Document.class,
                                MATCH_EVENTS)
                        .stream()
                        .map(document -> objectMapper.<JsonNode>valueToTree(document))
                        .toList();

        return new TeamScheduleResponse(
                team,
                rangeStart,
                rangeEnd,
                List.copyOf(matches),
                List.copyOf(trainings),
                List.copyOf(finishedEvents),
                List.copyOf(unavailable));
    }

    private List<JsonNode> fetchMatches(String teamId, List<String> unavailable) {
        try {
            JsonNode response = restClientBuilder
                    .baseUrl(matchServiceUrl)
                    .build()
                    .get()
                    .uri("/matches/team/{teamId}", teamId)
                    .retrieve()
                    .body(JsonNode.class);
            return toList(response);
        } catch (Exception exception) {
            log.warn("Match service unavailable for team {}: {}", teamId, exception.getMessage());
            unavailable.add("match-service");
            Query query = Query.query(new Criteria()
                    .orOperator(
                            Criteria.where("homeTeamId").is(teamId),
                            Criteria.where("awayTeamId").is(teamId)));
            return mongoTemplate.find(query, Document.class, MATCH_SNAPSHOTS).stream()
                    .map(document -> objectMapper.<JsonNode>valueToTree(document))
                    .toList();
        }
    }

    private List<JsonNode> fetchTrainings(String teamId, List<String> unavailable) {
        try {
            JsonNode response = restClientBuilder
                    .baseUrl(trainServiceUrl)
                    .build()
                    .get()
                    .uri("/trainings/teams/{teamId}", teamId)
                    .retrieve()
                    .body(JsonNode.class);
            return toList(response);
        } catch (Exception exception) {
            log.warn("Training service unavailable for team {}: {}", teamId, exception.getMessage());
            unavailable.add("training-service");
            return mongoTemplate
                    .find(Query.query(Criteria.where("teamId").is(teamId)), Document.class, TRAINING_SNAPSHOTS)
                    .stream()
                    .map(document -> objectMapper.<JsonNode>valueToTree(document))
                    .toList();
        }
    }

    /**
     * Keep relationship IDs for internal operations, but add display labels so
     * clients never need to render foreign keys as human-readable data.
     */
    private JsonNode enrichMatch(JsonNode value, List<String> unavailable) {
        if (!(value instanceof ObjectNode node)) return value;
        addTeamName(node, "homeTeamId", "homeTeamName", unavailable);
        addTeamName(node, "awayTeamId", "awayTeamName", unavailable);
        addRemoteName(
                node,
                "stadiumId",
                "stadiumName",
                stadiumServiceUrl,
                "/stadiums/{id}",
                "Venue details unavailable",
                unavailable);
        addRemoteName(
                node,
                "refereeId",
                "refereeName",
                refereeServiceUrl,
                "/referee/{id}",
                "Referee not assigned",
                unavailable);
        return node;
    }

    private JsonNode enrichTraining(JsonNode value, List<String> unavailable) {
        if (!(value instanceof ObjectNode node)) return value;
        JsonNode fieldId = node.get("fieldId");
        if (fieldId == null || fieldId.isNull() || fieldId.asText().isBlank()) {
            node.put("fieldName", "Training field not assigned");
            return node;
        }
        try {
            JsonNode field = restClientBuilder
                    .baseUrl(trainServiceUrl)
                    .build()
                    .get()
                    .uri("/fields/{id}", fieldId.asText())
                    .retrieve()
                    .body(JsonNode.class);
            String city = field == null ? null : field.path("city").asText(null);
            node.put("fieldName", city == null || city.isBlank() ? "Training field" : city + " training field");
        } catch (Exception exception) {
            node.put("fieldName", "Training field details unavailable");
            unavailable.add("training-field-names");
            log.debug("Unable to resolve training field display name: {}", exception.getMessage());
        }
        return node;
    }

    private void addTeamName(ObjectNode node, String idField, String nameField, List<String> unavailable) {
        JsonNode id = node.get(idField);
        if (id == null || id.isNull() || id.asText().isBlank()) {
            node.put(nameField, "Team not assigned");
            return;
        }
        try {
            node.put(nameField, teamService.get(id.asText()).getName());
        } catch (Exception exception) {
            node.put(nameField, "Team details unavailable");
            unavailable.add("team-names");
            log.debug("Unable to resolve team display name: {}", exception.getMessage());
        }
    }

    private void addRemoteName(
            ObjectNode node,
            String idField,
            String nameField,
            String baseUrl,
            String path,
            String fallback,
            List<String> unavailable) {
        JsonNode id = node.get(idField);
        if (id == null || id.isNull() || id.asText().isBlank()) {
            node.put(nameField, fallback);
            return;
        }
        try {
            JsonNode response = restClientBuilder
                    .baseUrl(baseUrl)
                    .build()
                    .get()
                    .uri(path, id.asText())
                    .retrieve()
                    .body(JsonNode.class);
            String name = response == null ? null : response.path("name").asText(null);
            node.put(nameField, name == null || name.isBlank() ? fallback : name);
        } catch (Exception exception) {
            node.put(nameField, fallback);
            unavailable.add(nameField.replace("Name", "-names").toLowerCase());
            log.debug("Unable to resolve {}: {}", nameField, exception.getMessage());
        }
    }

    private List<JsonNode> toList(JsonNode response) {
        if (response == null || !response.isArray()) return List.of();
        List<JsonNode> items = new ArrayList<>();
        response.forEach(items::add);
        return items;
    }

    private boolean inRange(String value, LocalDate from, LocalDate to) {
        if (value == null || value.length() < 10) return false;
        try {
            LocalDate date = LocalDate.parse(value.substring(0, 10));
            return !date.isBefore(from) && !date.isAfter(to);
        } catch (Exception ignored) {
            return false;
        }
    }
}
