package com.kerfaiyassine.match.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.match.dtos.RefereeParticipationRequest;
import com.kerfaiyassine.match.entities.*;
import com.kerfaiyassine.match.repositories.MatchRepository;
import com.kerfaiyassine.match.repositories.MatchEventRepository;
import java.time.Instant;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class RefereeParticipationService {
    private final MatchRepository matches;
    private final MatchEventRepository matchEvents;
    private final ResultService results;
    private final RestClient.Builder clients;

    @Value("${services.player.url:http://localhost:8051}")
    private String playerUrl;

    public Participation save(String matchId, RefereeParticipationRequest request) {
        return saveAll(matchId, List.of(request)).get(0);
    }

    public List<Participation> saveAll(String matchId, List<RefereeParticipationRequest> requests) {
        if (requests == null || requests.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "At least one participation is required");
        }
        Match match = matches.findById(matchId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Match not found"));
        String refereeId = requests.get(0).refereeId();
        if (!requests.stream().allMatch(request -> refereeId.equals(request.refereeId()))
                || !refereeId.equals(match.getRefereeId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Only the assigned referee can submit player participations");
        }
        if (match.getStatus() != MatchStatus.IN_PROGRESS && match.getStatus() != MatchStatus.COMPLETED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Participations can only be recorded during or after the match");
        }

        Map<String, EventStats> eventStats = aggregateConfirmedEvents(matchId);

        Map<String, Participation> existingByPlayer = new HashMap<>();
        for (Participation participation : results.matchPlayers(matchId)) {
            existingByPlayer.put(participation.getPlayerId(), participation);
        }

        Set<String> submittedPlayers = new HashSet<>();
        List<Participation> records = new ArrayList<>();
        Instant now = Instant.now();
        for (RefereeParticipationRequest request : requests) {
            if (!submittedPlayers.add(request.playerId())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Duplicate player in participation batch");
            }
            String teamId = validatePlayerTeam(request.playerId(), match);
            Participation record = existingByPlayer.get(request.playerId());
            boolean isNew = record == null;
            if (isNew) {
                record = Participation.builder()
                        .matchId(matchId)
                        .playerId(request.playerId())
                        .eventVersion(1)
                        .eventPublished(false)
                        .build();
            }

            boolean changed = isNew
                    || !Objects.equals(record.getTeamId(), teamId)
                    || !Objects.equals(record.getRefereeId(), refereeId)
                    || !Objects.equals(record.getMinutesPlayed(), request.minutesPlayed())
                    || !Objects.equals(record.getRating(), request.rating())
                    || !Objects.equals(record.getGoals(), request.goals())
                    || !Objects.equals(record.getAssists(), request.assists())
                    || !Objects.equals(record.getCards(), request.cards());

            record.setTeamId(teamId);
            record.setRefereeId(refereeId);
            record.setMinutesPlayed(request.minutesPlayed());
            record.setRating(request.rating());
            EventStats stats = eventStats.getOrDefault(request.playerId(), EventStats.empty());
            // Goals, assists and cards come from confirmed referee event records, not duplicate manual counters.
            record.setGoals(stats.goals());
            record.setAssists(stats.assists());
            record.setCards(stats.cards());
            record.setUpdatedAt(now);

            if (changed && !isNew) {
                record.setEventVersion((record.getEventVersion() == null ? 1 : record.getEventVersion()) + 1);
                record.setEventPublished(false);
                record.setEventPublishedAt(null);
            }
            records.add(record);
        }

        // Participation data and its publication state live in the same Mongo document.
        // The scheduled outbox publisher retries until Kafka acknowledges the event.
        return results.addAll(records);
    }

    private Map<String, EventStats> aggregateConfirmedEvents(String matchId) {
        Map<String, Integer> goals = new HashMap<>();
        Map<String, Integer> assists = new HashMap<>();
        Map<String, List<String>> cards = new HashMap<>();
        for (MatchEvent event : matchEvents.findByMatchIdOrderBySequenceAsc(matchId)) {
            if (!"CONFIRMED".equalsIgnoreCase(event.getDecision()) || event.getPlayerId() == null) continue;
            switch (event.getType().toUpperCase(Locale.ROOT)) {
                case "GOAL" -> {
                    goals.merge(event.getPlayerId(), 1, Integer::sum);
                    if (event.getRelatedPlayerId() != null && !event.getRelatedPlayerId().isBlank())
                        assists.merge(event.getRelatedPlayerId(), 1, Integer::sum);
                }
                case "YELLOW_CARD", "RED_CARD" ->
                        cards.computeIfAbsent(event.getPlayerId(), ignored -> new ArrayList<>())
                                .add(event.getType().toUpperCase(Locale.ROOT));
                default -> { }
            }
        }
        Set<String> playerIds = new HashSet<>();
        playerIds.addAll(goals.keySet());
        playerIds.addAll(assists.keySet());
        playerIds.addAll(cards.keySet());
        Map<String, EventStats> result = new HashMap<>();
        for (String playerId : playerIds) {
            result.put(playerId, new EventStats(goals.getOrDefault(playerId, 0),
                    assists.getOrDefault(playerId, 0), List.copyOf(cards.getOrDefault(playerId, List.of()))));
        }
        return result;
    }

    private record EventStats(int goals, int assists, List<String> cards) {
        private static EventStats empty() { return new EventStats(0, 0, List.of()); }
    }

    private String validatePlayerTeam(String playerId, Match match) {
        try {
            JsonNode player = clients.build()
                    .get()
                    .uri(playerUrl + "/player/{id}", playerId)
                    .retrieve()
                    .body(JsonNode.class);
            String teamId = player == null ? "" : player.path("teamId").asText();
            if (!match.getHomeTeamId().equals(teamId) && !match.getAwayTeamId().equals(teamId)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Player does not belong to either team in this match");
            }
            return teamId;
        } catch (ResponseStatusException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "Player service could not verify the participant", exception);
        }
    }
}
