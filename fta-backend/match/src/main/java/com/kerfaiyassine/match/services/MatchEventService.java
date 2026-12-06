package com.kerfaiyassine.match.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.match.dtos.RecordMatchEventRequest;
import com.kerfaiyassine.match.entities.*;
import com.kerfaiyassine.match.repositories.MatchEventRepository;
import com.kerfaiyassine.match.repositories.MatchRepository;
import java.time.Instant;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class MatchEventService {
    private final MatchRepository matches;
    private final MatchEventRepository events;
    private final MongoTemplate mongo;
    private final ResultService resultService;
    private final MatchScheduleEventPublisher scheduleEvents;
    private final RestClient.Builder clients;

    @Value("${services.referee.url:http://localhost:8100}")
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
            clients.build()
                    .get()
                    .uri(refereeUrl + "/referee/" + match.getRefereeId())
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "Assigned referee could not be verified by Referee service", ex);
        }
        match.setStatus(MatchStatus.IN_PROGRESS);
        Match saved = matches.save(match);
        scheduleEvents.publish("MATCH_STARTED", saved);
        return saved;
    }

    public MatchEvent record(String matchId, RecordMatchEventRequest request) {
        Match match = get(matchId);
        if (match.getStatus() != MatchStatus.IN_PROGRESS) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Events can only be recorded while the match is live");
        }
        if (!Objects.equals(match.getRefereeId(), request.refereeId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Only the assigned referee can record match events");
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
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Selected player does not belong to the selected event team");
            eventTeamId = playerTeamId;
        }
        String relatedPlayerTeamId = null;
        if (request.relatedPlayerId() != null && !request.relatedPlayerId().isBlank())
            relatedPlayerTeamId = validatePlayerTeam(request.relatedPlayerId(), match);

        String decision = request.decision().toUpperCase(Locale.ROOT);
        String type = request.type().toUpperCase(Locale.ROOT);
        if ("GOAL".equals(type) && eventTeamId != null && relatedPlayerTeamId != null
                && !eventTeamId.equals(relatedPlayerTeamId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "A goal assist must be attributed to a player on the scoring team");
        }
        String period = request.period().toUpperCase(Locale.ROOT);
        String id = UUID.randomUUID().toString();
        MatchEventSequence counter = mongo.findAndModify(
                Query.query(Criteria.where("_id").is(matchId)),
                new Update().inc("sequence", 1),
                FindAndModifyOptions.options().upsert(true).returnNew(true),
                MatchEventSequence.class);
        long sequence = counter.getSequence();
        Instant now = Instant.now();

        MatchEvent event = MatchEvent.builder()
                .eventId(id)
                .sequence(sequence)
                .matchId(matchId)
                .tournamentId(match.getTournamentId())
                .homeTeamId(match.getHomeTeamId())
                .awayTeamId(match.getAwayTeamId())
                .teamId(eventTeamId)
                .playerId(request.playerId())
                .relatedPlayerId(request.relatedPlayerId())
                .type(type)
                .period(period)
                .minute(request.minute())
                .addedTime(request.addedTime())
                .description(request.description())
                .refereeId(request.refereeId())
                .decision(decision)
                .occurredAt(now)
                .metadata(request.metadata() == null ? Map.of() : request.metadata())
                .build();

        events.save(event);
        if ("CONFIRMED".equals(decision)) refreshParticipationStats(matchId);

        if ("FULL_TIME".equals(type) && "CONFIRMED".equals(decision)) {
            complete(match);
        }
        return event;
    }

    private void refreshParticipationStats(String matchId) {
        Map<String, Integer> goals = new HashMap<>();
        Map<String, Integer> assists = new HashMap<>();
        Map<String, List<String>> cards = new HashMap<>();
        for (MatchEvent matchEvent : events.findByMatchIdOrderBySequenceAsc(matchId)) {
            if (!"CONFIRMED".equalsIgnoreCase(matchEvent.getDecision()) || matchEvent.getPlayerId() == null) continue;
            switch (matchEvent.getType().toUpperCase(Locale.ROOT)) {
                case "GOAL" -> {
                    goals.merge(matchEvent.getPlayerId(), 1, Integer::sum);
                    if (matchEvent.getRelatedPlayerId() != null && !matchEvent.getRelatedPlayerId().isBlank())
                        assists.merge(matchEvent.getRelatedPlayerId(), 1, Integer::sum);
                }
                case "YELLOW_CARD", "RED_CARD" ->
                        cards.computeIfAbsent(matchEvent.getPlayerId(), ignored -> new ArrayList<>())
                                .add(matchEvent.getType().toUpperCase(Locale.ROOT));
                default -> { }
            }
        }

        for (Participation participation : mongo.find(
                Query.query(Criteria.where("matchId").is(matchId)), Participation.class)) {
            String playerId = participation.getPlayerId();
            int playerGoals = goals.getOrDefault(playerId, 0);
            int playerAssists = assists.getOrDefault(playerId, 0);
            List<String> playerCards = List.copyOf(cards.getOrDefault(playerId, List.of()));
            boolean changed = !Objects.equals(participation.getGoals(), playerGoals)
                    || !Objects.equals(participation.getAssists(), playerAssists)
                    || !Objects.equals(participation.getCards(), playerCards);
            if (!changed) continue;
            participation.setGoals(playerGoals);
            participation.setAssists(playerAssists);
            participation.setCards(playerCards);
            participation.setEventVersion((participation.getEventVersion() == null ? 1
                    : participation.getEventVersion()) + 1);
            participation.setEventPublished(false);
            participation.setEventPublishedAt(null);
            participation.setUpdatedAt(Instant.now());
            mongo.save(participation);
        }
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
            JsonNode player = RestClient.create()
                    .get()
                    .uri(playerUrl + "/player/{id}", playerId)
                    .retrieve()
                    .body(JsonNode.class);
            String teamId = player == null ? "" : player.path("teamId").asText();
            if (!match.getHomeTeamId().equals(teamId) && !match.getAwayTeamId().equals(teamId))
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Player does not belong to either team in this match");
            return teamId;
        } catch (ResponseStatusException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "Player service could not verify the selected player", exception);
        }
    }

    private Match get(String id) {
        return matches.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Match not found"));
    }
}
