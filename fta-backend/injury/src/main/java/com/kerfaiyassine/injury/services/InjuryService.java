package com.kerfaiyassine.injury.services;

import com.kerfaiyassine.injury.dtos.InjuryEvent;
import com.kerfaiyassine.injury.dtos.InjuryRequest;
import com.kerfaiyassine.injury.entities.Injury;
import com.kerfaiyassine.injury.repositories.InjuryRepository;
import jakarta.transaction.Transactional;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class InjuryService {
    private final InjuryRepository repository;
    private final InjuryEventPublisher eventPublisher;

    public InjuryService(InjuryRepository repository, InjuryEventPublisher eventPublisher) {
        this.repository = repository;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public Injury create(InjuryRequest request) {
        Injury injury = new Injury();
        apply(injury, request);
        Injury saved = repository.save(injury);
        enqueue("INJURY_RECORDED", saved);
        return saved;
    }

    public Injury get(Long id) {
        return repository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Injury not found"));
    }

    public List<Injury> findByPlayer(String playerId) {
        return repository.findByPlayerIdOrderByDateOfInjuryDesc(playerId);
    }

    public List<Injury> findAll() {
        return repository.findAll();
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
        eventPublisher.enqueue(new InjuryEvent(
                UUID.randomUUID().toString(),
                eventType,
                injury.getId(),
                injury.getPlayerId(),
                injury.getDateOfInjury(),
                injury.getDuration(),
                injury.getType(),
                Instant.now()));
    }
}
