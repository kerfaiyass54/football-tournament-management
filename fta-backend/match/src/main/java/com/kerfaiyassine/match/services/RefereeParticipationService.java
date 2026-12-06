package com.kerfaiyassine.match.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.match.dtos.RefereeParticipationRequest;
import com.kerfaiyassine.match.entities.*;
import com.kerfaiyassine.match.repositories.MatchRepository;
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
            record.setGoals(request.goals());
            record.setAssists(request.assists());
            record.setCards(request.cards());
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
