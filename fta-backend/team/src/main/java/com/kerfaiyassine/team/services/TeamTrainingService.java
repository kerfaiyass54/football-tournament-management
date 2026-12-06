package com.kerfaiyassine.team.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.team.dto.TeamTrainingSessionDTO;
import com.kerfaiyassine.team.dto.TeamTrainingStatisticsResponse;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
@Slf4j
public class TeamTrainingService {
    private final TeamService teamService;
    private final RestClient.Builder restClientBuilder;

    @Value("${services.train.base-url:http://localhost:8040}")
    private String trainServiceUrl;

    public Page<TeamTrainingSessionDTO> getSessions(String teamId, int page, int size, String search) {
        if (page < 0 || size < 1 || size > 50) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Page must be non-negative and size must be between 1 and 50");
        }
        teamService.get(teamId);
        List<TeamTrainingSessionDTO> sessions = fetchSessions(teamId);
        if (search != null && !search.isBlank()) {
            String query = search.trim().toLowerCase();
            sessions = sessions.stream()
                    .filter(session -> (session.exerciseType() != null
                                    && session.exerciseType().toLowerCase().contains(query))
                            || (session.fieldId() != null
                                    && session.fieldId().toLowerCase().contains(query))
                            || (session.id() != null
                                    && session.id().toLowerCase().contains(query)))
                    .toList();
        }
        sessions = sessions.stream()
                .sorted(Comparator.comparing(TeamTrainingSessionDTO::date))
                .toList();
        int start = Math.min(page * size, sessions.size());
        int end = Math.min(start + size, sessions.size());
        return new PageImpl<>(sessions.subList(start, end), PageRequest.of(page, size), sessions.size());
    }

    public TeamTrainingStatisticsResponse getStatistics(String teamId) {
        teamService.get(teamId);
        List<TeamTrainingSessionDTO> sessions = fetchSessions(teamId);
        LocalDate today = LocalDate.now();
        LocalDate thirtyDaysAgo = today.minusDays(30);
        List<TeamTrainingSessionDTO> upcoming = sessions.stream()
                .filter(session -> !session.date().isBefore(today))
                .toList();
        List<TeamTrainingSessionDTO> completed = sessions.stream()
                .filter(session -> session.date().isBefore(today))
                .toList();
        int totalMinutes = sessions.stream()
                .mapToInt(session -> session.duration() == null ? 0 : session.duration())
                .sum();
        int average = sessions.isEmpty() ? 0 : Math.round((float) totalMinutes / sessions.size());
        int last30Days = sessions.stream()
                .filter(session -> !session.date().isBefore(thirtyDaysAgo)
                        && !session.date().isAfter(today))
                .toList()
                .size();
        int thisMonth = sessions.stream()
                .filter(session -> session.date().getYear() == today.getYear()
                        && session.date().getMonth() == today.getMonth())
                .toList()
                .size();
        int completionRate = sessions.isEmpty() ? 0 : Math.round((float) completed.size() / sessions.size() * 100);
        LocalDate nextSession = upcoming.stream()
                .map(TeamTrainingSessionDTO::date)
                .min(LocalDate::compareTo)
                .orElse(null);
        Map<String, Long> exerciseTypes = sessions.stream()
                .collect(Collectors.groupingBy(
                        session -> session.exerciseType() == null ? "Unspecified" : session.exerciseType(),
                        Collectors.counting()));
        Map<String, Long> fields = sessions.stream()
                .collect(Collectors.groupingBy(
                        session -> session.fieldId() == null ? "Unassigned" : session.fieldId(),
                        Collectors.counting()));

        return new TeamTrainingStatisticsResponse(
                sessions.size(),
                upcoming.size(),
                completed.size(),
                last30Days,
                thisMonth,
                totalMinutes,
                Math.round(totalMinutes / 60.0 * 10.0) / 10.0,
                average,
                completionRate,
                nextSession,
                exerciseTypes,
                fields);
    }

    private List<TeamTrainingSessionDTO> fetchSessions(String teamId) {
        try {
            JsonNode response = restClientBuilder
                    .baseUrl(trainServiceUrl)
                    .build()
                    .get()
                    .uri("/trainings/teams/{teamId}", teamId)
                    .retrieve()
                    .body(JsonNode.class);
            if (response == null || !response.isArray()) return List.of();
            return java.util.stream.StreamSupport.stream(response.spliterator(), false)
                    .map(this::mapSession)
                    .toList();
        } catch (Exception exception) {
            log.warn("Training service unavailable for team {}: {}", teamId, exception.getMessage());
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "Training service is unavailable", exception);
        }
    }

    private TeamTrainingSessionDTO mapSession(JsonNode node) {
        return new TeamTrainingSessionDTO(
                node.path("id").asText(),
                LocalDate.parse(node.path("date").asText().substring(0, 10)),
                node.path("duration").asInt(),
                node.path("exerciseType").asText("Unspecified"),
                node.path("teamId").asText(),
                node.path("fieldId").asText());
    }
}
