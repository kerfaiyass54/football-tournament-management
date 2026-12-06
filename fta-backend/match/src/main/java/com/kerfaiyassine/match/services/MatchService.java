package com.kerfaiyassine.match.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kerfaiyassine.match.dtos.DelayMatchRequest;
import com.kerfaiyassine.match.entities.*;
import com.kerfaiyassine.match.repositories.MatchRepository;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class MatchService {
    private final MatchRepository repository;
    private final ObjectMapper objectMapper;
    private final RestClient.Builder restClientBuilder;
    private final MatchScheduleEventPublisher scheduleEvents;

    @Value("${services.ticket.url:http://localhost:8058}")
    private String ticketServiceUrl;

    @Value("${services.referee.url:http://localhost:8100}")
    private String refereeServiceUrl;

    public Match create(Match m) {
        validate(m);
        m.setId(null);
        Match saved = repository.save(m);
        scheduleEvents.publish("MATCH_CREATED", saved);
        return saved;
    }

    @KafkaListener(topics = "${app.kafka.topics.tournament-fixtures:tournament.fixtures.generated}",
            groupId = "${app.kafka.tournament-fixtures-group:match-service-tournament-fixtures}")
    public void consumeTournamentFixtureBatch(String rawEvent) {
        try {
            JsonNode event = objectMapper.readTree(rawEvent);
            String batchId = event.path("eventId").asText();
            String tournamentId = event.path("tournamentId").asText();
            JsonNode fixtures = event.path("fixtures");
            if (batchId.isBlank() || tournamentId.isBlank() || !fixtures.isArray())
                throw new IllegalArgumentException("Invalid tournament fixture batch");
            for (int index = 0; index < fixtures.size(); index++) {
                String sourceEventId = tournamentId + ":" + fixtures.get(index).path("round").asText()
                        + ":" + fixtures.get(index).path("matchNumber").asText();
                if (repository.findBySourceEventId(sourceEventId).isPresent()) continue;
                JsonNode fixture = fixtures.get(index);
                Match match = Match.builder()
                        .sourceEventId(sourceEventId)
                        .tournamentId(tournamentId)
                        .homeTeamId(fixture.path("homeTeamId").asText())
                        .awayTeamId(fixture.path("awayTeamId").asText())
                        .round(fixture.path("round").asText())
                        .matchNumber(fixture.path("matchNumber").asInt())
                        .date(java.time.LocalDate.parse(fixture.path("date").asText()))
                        .time(java.time.LocalTime.parse(fixture.path("time").asText()))
                        .type("OFFICIAL")
                        .refereeId(fixture.path("refereeId").asText(null))
                        .stadiumId(fixture.path("stadiumId").asText(null))
                        .status(MatchStatus.SCHEDULED)
                        .build();
                create(match);
            }
        } catch (Exception exception) {
            throw new IllegalStateException("Could not consume tournament fixture batch", exception);
        }
    }

    public Match get(String id) {
        return repository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Match not found"));
    }

    public List<Match> all() {
        return repository.findAll();
    }

    public List<Match> tournament(String id) {
        return repository.findByTournamentIdOrderByDateAscTimeAsc(id);
    }

    public List<Match> teamMatches(String teamId) {
        return repository.findByHomeTeamIdOrAwayTeamIdOrderByDateAscTimeAsc(teamId, teamId);
    }

    public Match update(String id, Match input) {
        Match current = get(id);
        if (current.getStatus() == MatchStatus.COMPLETED)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Completed match cannot be changed");
        validate(input);
        current.setDate(input.getDate());
        current.setTime(input.getTime());
        current.setType(input.getType());
        current.setWeather(input.getWeather());
        current.setHomeTeamId(input.getHomeTeamId());
        current.setAwayTeamId(input.getAwayTeamId());
        current.setRefereeId(input.getRefereeId());
        current.setStadiumId(input.getStadiumId());
        current.setRound(input.getRound());
        current.setMatchNumber(input.getMatchNumber());
        Match saved = repository.save(current);
        scheduleEvents.publish("MATCH_UPDATED", saved);
        return saved;
    }

    public Match assignReferee(String id, String refereeId) {
        Match match = get(id);
        if (match.getStatus() == MatchStatus.IN_PROGRESS || match.getStatus() == MatchStatus.COMPLETED)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A referee cannot be changed after kickoff");
        try {
            restClientBuilder
                    .build()
                    .get()
                    .uri(refereeServiceUrl + "/referee/integrations/{id}", refereeId)
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "The selected referee could not be verified", exception);
        }
        match.setRefereeId(refereeId);
        Match saved = repository.save(match);
        scheduleEvents.publish("MATCH_REFEREE_ASSIGNED", saved);
        return saved;
    }

    public Match status(String id, MatchStatus status) {
        Match m = get(id);
        if (m.getStatus() == MatchStatus.COMPLETED && status != MatchStatus.TO_BE_REPEATED)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Completed match can only be marked for repetition");
        m.setStatus(status);
        Match saved = repository.save(m);
        scheduleEvents.publish("MATCH_STATUS_CHANGED", saved);
        return saved;
    }

    public Match delay(String id, DelayMatchRequest r) {
        Match m = get(id);
        if (m.getStatus() == MatchStatus.COMPLETED || m.getStatus() == MatchStatus.CANCELLED)
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Completed or cancelled matches cannot be postponed");
        if (m.getOriginalDate() == null) {
            m.setOriginalDate(m.getDate());
            m.setOriginalTime(m.getTime());
        }
        m.setDate(r.newDate());
        m.setTime(r.newTime());
        m.setDelayReason(r.reason());
        m.setStatus(MatchStatus.POSTPONED);
        Match saved = repository.save(m);
        scheduleEvents.publish("MATCH_DELAYED", saved);
        return saved;
    }

    public JsonNode tickets(String id) {
        get(id);
        try {
            return restClientBuilder
                    .baseUrl(ticketServiceUrl)
                    .build()
                    .get()
                    .uri("/tickets/match/{id}", id)
                    .retrieve()
                    .body(JsonNode.class);
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Ticket service is unavailable");
        }
    }

    private void validate(Match m) {
        if (m.getHomeTeamId() != null && m.getHomeTeamId().equals(m.getAwayTeamId()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A team cannot play against itself");
    }
}
