package com.kerfaiyassine.match.services;

import com.fasterxml.jackson.databind.JsonNode;

import com.kerfaiyassine.match.dtos.RecordMatchEventRequest;
import com.kerfaiyassine.match.entities.*;
import com.kerfaiyassine.match.events.MatchEventMessage;
import com.kerfaiyassine.match.repositories.MatchEventRepository;
import com.kerfaiyassine.match.repositories.MatchRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
public class MatchEventService {
    private final MatchRepository matches;
    private final MatchEventRepository events;
    private final MongoTemplate mongo;
    private final KafkaTemplate<String, Object> kafka;
    private final ResultService resultService;
    private final MatchScheduleEventPublisher scheduleEvents;

    @Value("${referee.service.url:http://localhost:8100}")
    private String refereeUrl;

    @Value("${services.player.url:http://localhost:8051}")
    private String playerUrl;

    public Match start(String matchId) {
        Match match = get(matchId);
        if (match.getStatus() != MatchStatus.SCHEDULED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only scheduled matches can start");
        }
        if (match.getRefereeId() == null || match.getRefereeId().isBlank()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A referee must be assigned before kickoff");
        }
        try {
            RestClient.create().get()
                    .uri(refereeUrl + "/referee/integrations/" + match.getRefereeId())
                    .retrieve().toBodilessEntity();
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Assigned referee could not be verified by Referee service", ex);
        }
        match.setStatus(MatchStatus.IN_PROGRESS);
        Match saved = matches.save(match);
        scheduleEvents.publish("MATCH_STARTED", saved);
        return saved;
    }

    public MatchEvent record(String matchId, RecordMatchEventRequest request) {
        Match match = get(matchId);
        if (match.getStatus() != MatchStatus.IN_PROGRESS) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Events can only be recorded while the match is live");
        }
        if (!Objects.equals(match.getRefereeId(), request.refereeId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the assigned referee can record match events");
        }
        if (request.teamId() != null
                && !request.teamId().equals(match.getHomeTeamId())
                && !request.teamId().equals(match.getAwayTeamId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Event team must participate in this match");
        }
        String eventTeamId = request.teamId();
        if (request.playerId() != null && !request.playerId().isBlank()) {
            String playerTeamId = validatePlayerTeam(request.playerId(), match);
            if (eventTeamId != null && !eventTeamId.equals(playerTeamId))
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selected player does not belong to the selected event team");
            eventTeamId = playerTeamId;
        }
        if (request.relatedPlayerId() != null && !request.relatedPlayerId().isBlank())
            validatePlayerTeam(request.relatedPlayerId(), match);

        String decision = request.decision().toUpperCase(Locale.ROOT);
        String type = request.type().toUpperCase(Locale.ROOT);
        String period = request.period().toUpperCase(Locale.ROOT);
        String id = UUID.randomUUID().toString();
        MatchEventSequence counter = mongo.findAndModify(
                Query.query(Criteria.where("_id").is(matchId)),
                new Update().inc("sequence", 1),
                FindAndModifyOptions.options().upsert(true).returnNew(true),
                MatchEventSequence.class
        );
        long sequence = counter.getSequence();
        Instant now = Instant.now();

        MatchEvent event = MatchEvent.builder()
                .eventId(id).sequence(sequence).matchId(matchId).tournamentId(match.getTournamentId())
                .homeTeamId(match.getHomeTeamId()).awayTeamId(match.getAwayTeamId())
                .teamId(eventTeamId).playerId(request.playerId()).relatedPlayerId(request.relatedPlayerId())
                .type(type).period(period).minute(request.minute()).addedTime(request.addedTime())
                .description(request.description()).refereeId(request.refereeId()).decision(decision)
                .occurredAt(now).metadata(request.metadata() == null ? Map.of() : request.metadata())
                .build();

        events.save(event);
        MatchEventMessage message = new MatchEventMessage(
                id, sequence, matchId, match.getTournamentId(), match.getHomeTeamId(), match.getAwayTeamId(),
                event.getTeamId(), event.getPlayerId(), event.getRelatedPlayerId(), type, period,
                event.getMinute(), event.getAddedTime(), event.getDescription(), event.getRefereeId(),
                decision, now, event.getMetadata()
        );
        kafka.send("match.events.raw", matchId, message);

        if ("FULL_TIME".equals(type) && "CONFIRMED".equals(decision)) {
            complete(match);
        }
        return event;
    }

    public List<MatchEvent> events(String matchId) {
        get(matchId);
        return events.findByMatchIdOrderBySequenceAsc(matchId);
    }

    private void complete(Match match) {
        int homeGoals = 0;
        int awayGoals = 0;
        for (MatchEvent event : events.findByMatchIdOrderBySequenceAsc(match.getId())) {
            if (!"CONFIRMED".equals(event.getDecision()) || event.getTeamId() == null) {
                continue;
            }
            if ("GOAL".equals(event.getType())) {
                if (event.getTeamId().equals(match.getHomeTeamId())) homeGoals++;
                else if (event.getTeamId().equals(match.getAwayTeamId())) awayGoals++;
            } else if ("OWN_GOAL".equals(event.getType())) {
                if (event.getTeamId().equals(match.getHomeTeamId())) awayGoals++;
                else if (event.getTeamId().equals(match.getAwayTeamId())) homeGoals++;
            }
        }

        Result finalResult = Result.builder()
                .matchId(match.getId())
                .tournamentId(match.getTournamentId())
                .homeTeamId(match.getHomeTeamId())
                .awayTeamId(match.getAwayTeamId())
                .homeGoals(homeGoals)
                .awayGoals(awayGoals)
                .build();
        try {
            resultService.save(finalResult);
            match.setStatus(MatchStatus.COMPLETED);
            Match saved = matches.save(match);
            scheduleEvents.publish("MATCH_FINISHED", saved);
        } catch (IllegalStateException alreadySaved) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, alreadySaved.getMessage(), alreadySaved);
        }
    }


    private String validatePlayerTeam(String playerId, Match match) {
        try {
            JsonNode player = RestClient.create().get()
                    .uri(playerUrl + "/player/{id}", playerId)
                    .retrieve().body(JsonNode.class);
            String teamId = player == null ? "" : player.path("teamId").asText();
            if (!match.getHomeTeamId().equals(teamId) && !match.getAwayTeamId().equals(teamId))
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Player does not belong to either team in this match");
            return teamId;
        } catch (ResponseStatusException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Player service could not verify the selected player", exception);
        }
    }

    private Match get(String id) {
        return matches.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Match not found"));
    }
}
