package com.kerfaiyassine.team.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kerfaiyassine.team.dto.TeamDTO;
import com.kerfaiyassine.team.dto.TeamScheduleResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.Document;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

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

    public TeamScheduleResponse getSchedule(String teamId, LocalDate from, LocalDate to) {
        TeamDTO team = teamService.get(teamId);
        LocalDate rangeStart = from == null ? LocalDate.now().withDayOfMonth(1) : from;
        LocalDate rangeEnd = to == null ? rangeStart.withDayOfMonth(rangeStart.lengthOfMonth()) : to;
        if (rangeEnd.isBefore(rangeStart)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Schedule end date must not be before start date");

        List<String> unavailable = new ArrayList<>();
        List<JsonNode> matches = fetchMatches(teamId, unavailable).stream()
                .filter(item -> inRange(item.path("date").asText(), rangeStart, rangeEnd)).toList();
        List<JsonNode> trainings = fetchTrainings(teamId, unavailable).stream()
                .filter(item -> inRange(item.path("date").asText(), rangeStart, rangeEnd)).toList();

        Set<String> completedMatchIds = matches.stream()
                .filter(item -> "COMPLETED".equalsIgnoreCase(item.path("status").asText()))
                .map(item -> item.path("id").asText())
                .filter(id -> !id.isBlank())
                .collect(Collectors.toSet());

        List<JsonNode> finishedEvents = completedMatchIds.isEmpty()
                ? List.of()
                : mongoTemplate.find(Query.query(Criteria.where("matchId").in(completedMatchIds)),
                        Document.class, MATCH_EVENTS).stream()
                        .map(document -> objectMapper.<JsonNode>valueToTree(document))
                        .toList();

        return new TeamScheduleResponse(team, rangeStart, rangeEnd, List.copyOf(matches),
                List.copyOf(trainings), List.copyOf(finishedEvents), List.copyOf(unavailable));
    }

    private List<JsonNode> fetchMatches(String teamId, List<String> unavailable) {
        try {
            JsonNode response = restClientBuilder.baseUrl(matchServiceUrl).build()
                    .get().uri("/matches/team/{teamId}", teamId).retrieve().body(JsonNode.class);
            return toList(response);
        } catch (Exception exception) {
            log.warn("Match service unavailable for team {}: {}", teamId, exception.getMessage());
            unavailable.add("match-service");
            Query query = Query.query(new Criteria().orOperator(
                    Criteria.where("homeTeamId").is(teamId), Criteria.where("awayTeamId").is(teamId)));
            return mongoTemplate.find(query, Document.class, MATCH_SNAPSHOTS).stream()
                    .map(document -> objectMapper.<JsonNode>valueToTree(document)).toList();
        }
    }

    private List<JsonNode> fetchTrainings(String teamId, List<String> unavailable) {
        try {
            JsonNode response = restClientBuilder.baseUrl(trainServiceUrl).build()
                    .get().uri("/trainings/teams/{teamId}", teamId).retrieve().body(JsonNode.class);
            return toList(response);
        } catch (Exception exception) {
            log.warn("Training service unavailable for team {}: {}", teamId, exception.getMessage());
            unavailable.add("training-service");
            return mongoTemplate.find(Query.query(Criteria.where("teamId").is(teamId)),
                    Document.class, TRAINING_SNAPSHOTS).stream()
                    .map(document -> objectMapper.<JsonNode>valueToTree(document)).toList();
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
