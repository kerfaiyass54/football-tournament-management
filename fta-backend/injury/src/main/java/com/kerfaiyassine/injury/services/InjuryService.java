package com.kerfaiyassine.injury.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.injury.dtos.InjuryCureRequest;
import com.kerfaiyassine.injury.dtos.InjuryEvent;
import com.kerfaiyassine.injury.dtos.InjuryRequest;
import com.kerfaiyassine.injury.entities.Injury;
import com.kerfaiyassine.injury.entities.InjuryStatus;
import com.kerfaiyassine.injury.repositories.InjuryRepository;
import jakarta.transaction.Transactional;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
public class InjuryService {
    private final InjuryRepository repository;
    private final InjuryEventPublisher eventPublisher;
    private final RestClient.Builder clients;

    @Value("${services.team.url:http://localhost:8054}") private String teamUrl;
    @Value("${services.player.url:http://localhost:8051}") private String playerUrl;

    public InjuryService(InjuryRepository repository, InjuryEventPublisher eventPublisher, RestClient.Builder clients) {
        this.repository = repository;
        this.eventPublisher = eventPublisher;
        this.clients = clients;
    }

    @Transactional
    public Injury create(InjuryRequest request) {
        Injury injury = new Injury();
        apply(injury, request);
        injury.setStatus(InjuryStatus.PENDING_START);
        Injury saved = repository.save(injury);
        enqueue("INJURY_RECORDED", saved);
        return saved;
    }

    @Transactional
    public Injury recordFromEvent(String sourceEventId, String playerId, String expectedTeamId, String injuryType, Integer duration, LocalDate date) {
        if (sourceEventId == null || sourceEventId.isBlank() || playerId == null || playerId.isBlank()
                || injuryType == null || injuryType.isBlank() || duration == null || duration <= 0) {
            throw new IllegalArgumentException("A generated injury requires event, player, type and positive duration");
        }
        return repository.findBySourceEventId(sourceEventId).orElseGet(() -> {
            JsonNode player = clients.build().get().uri(playerUrl + "/player/{id}", playerId)
                    .retrieve().body(JsonNode.class);
            String actualTeamId = player == null ? "" : player.path("teamId").asText();
            if (actualTeamId.isBlank() || (expectedTeamId != null && !expectedTeamId.isBlank()
                    && !expectedTeamId.equals(actualTeamId))) {
                throw new IllegalArgumentException("Generated injury player must belong to the event team");
            }
            Injury injury = Injury.builder()
                    .sourceEventId(sourceEventId)
                    .playerId(playerId)
                    .type(injuryType)
                    .duration(duration)
                    .dateOfInjury(date == null ? LocalDate.now() : date)
                    .status(InjuryStatus.PENDING_START)
                    .build();
            Injury saved = repository.save(injury);
            enqueue("INJURY_RECORDED", saved);
            return saved;
        });
    }

    public Injury get(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Injury not found"));
    }

    public List<Injury> findByPlayer(String playerId) {
        return repository.findByPlayerIdOrderByDateOfInjuryDesc(playerId);
    }

    public List<Injury> findAll() { return repository.findAll(); }

    public List<Injury> findCurrentByTeam(String teamId) {
        try {
            JsonNode roster = clients.build().get().uri(teamUrl + "/team/{id}/roster", teamId)
                    .retrieve().body(JsonNode.class);
            JsonNode players = roster == null ? null : roster.path("players");
            if (players == null || !players.isArray()) return List.of();
            List<String> ids = new ArrayList<>();
            players.forEach(player -> {
                String id = player.path("id").asText();
                if (!id.isBlank()) ids.add(id);
            });
            return ids.isEmpty() ? List.of()
                    : repository.findByPlayerIdInAndStatusNotOrderByDateOfInjuryDesc(ids, InjuryStatus.FINISHED);
        } catch (Exception exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Team roster could not be loaded to retrieve current injuries", exception);
        }
    }

    @Transactional
    public Injury startCure(Long injuryId, InjuryCureRequest request) {
        Injury injury = get(injuryId);
        if (injury.getStatus() != InjuryStatus.PENDING_START)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only injuries pending treatment can start a cure");
        try {
            JsonNode player = clients.build().get().uri(playerUrl + "/player/{id}", injury.getPlayerId())
                    .retrieve().body(JsonNode.class);
            if (player == null || !request.teamId().equals(player.path("teamId").asText()))
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The selected team does not own this player");
            clients.build().patch()
                    .uri(teamUrl + "/team/{id}/budget/debit?amount={amount}", request.teamId(), request.cost())
                    .retrieve().toBodilessEntity();
        } catch (ResponseStatusException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Cure could not be funded by the team's available budget", exception);
        }
        injury.setCureCost(request.cost());
        injury.setCureStartedAt(Instant.now());
        injury.setStatus(InjuryStatus.PENDING_CURE);
        Injury saved = repository.save(injury);
        enqueue("INJURY_CURE_STARTED", saved);
        return saved;
    }

    @Transactional
    public Injury finishCure(Long injuryId) {
        Injury injury = get(injuryId);
        if (injury.getStatus() != InjuryStatus.PENDING_CURE)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only an active cure can be finished");
        injury.setStatus(InjuryStatus.FINISHED);
        Injury saved = repository.save(injury);
        enqueue("INJURY_CURED", saved);
        return saved;
    }

    @Transactional
    public Injury update(Long id, InjuryRequest request) {
        Injury injury = get(id);
        apply(injury, request);
        Injury saved = repository.save(injury);
        enqueue("INJURY_UPDATED", saved);
        return saved;
    }

    @Transactional
    public void delete(Long id) {
        Injury injury = get(id);
        repository.delete(injury);
        enqueue("INJURY_REMOVED", injury);
    }

    private void apply(Injury injury, InjuryRequest request) {
        injury.setDateOfInjury(request.dateOfInjury());
        injury.setDuration(request.duration());
        injury.setType(request.type());
        injury.setPlayerId(request.playerId());
    }

    private void enqueue(String eventType, Injury injury) {
        eventPublisher.enqueue(new InjuryEvent(UUID.randomUUID().toString(), eventType, injury.getId(),
                injury.getPlayerId(), injury.getDateOfInjury(), injury.getDuration(), injury.getType(),
                injury.getStatus() == null ? InjuryStatus.PENDING_START.name() : injury.getStatus().name(),
                injury.getCureCost(), Instant.now()));
    }
}