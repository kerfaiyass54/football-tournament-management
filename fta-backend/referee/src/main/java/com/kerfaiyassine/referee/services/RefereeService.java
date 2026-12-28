package com.kerfaiyassine.referee.services;

import com.kerfaiyassine.referee.dtos.RefereeDTO;
import com.kerfaiyassine.referee.entities.Referee;
import com.kerfaiyassine.referee.events.RoleProfileEventPublisher;
import com.kerfaiyassine.referee.repositories.RefereeRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class RefereeService {

    private final RefereeRepository refereeRepository;
    private final RoleProfileEventPublisher roleProfileEvents;

    public RefereeService(RefereeRepository refereeRepository, RoleProfileEventPublisher roleProfileEvents) {
        this.refereeRepository = refereeRepository;
        this.roleProfileEvents = roleProfileEvents;
    }

    public RefereeDTO mapToDTO(Referee referee) {
        RefereeDTO refereeDTO = new RefereeDTO();
        refereeDTO.setId(referee.getId());
        refereeDTO.setName(referee.getName());
        refereeDTO.setNationality(referee.getNationality());
        return refereeDTO;
    }

    @CacheEvict(
            value = {"referees", "referees_pages", "referees_name"},
            allEntries = true)
    public RefereeDTO addReferee(RefereeDTO referee) {
        Referee referee1 = new Referee();
        referee1.setId(referee.getId());
        referee1.setName(referee.getName());
        referee1.setNationality(referee.getNationality());
        Referee saved = refereeRepository.save(referee1);
        roleProfileEvents.publish(saved.getId().toString(), saved.getName());
        return mapToDTO(saved);
    }

    @Cacheable(value = "referees_name", key = "#name")
    public RefereeDTO getRefereeByName(String name) {
        Referee referee = refereeRepository.findRefereeByName(name);
        if (referee == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Referee not found");
        return mapToDTO(referee);
    }

    @Cacheable(value = "referees", key = "#id")
    public RefereeDTO getReferee(Long id) {
        Referee referee = refereeRepository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Referee not found"));
        return mapToDTO(referee);
    }

    @CacheEvict(
            value = {"referees", "referees_pages", "referees_name"},
            allEntries = true)
    public RefereeDTO updateReferee(Long id, RefereeDTO request) {
        Referee referee = refereeRepository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Referee not found"));
        referee.setName(request.getName());
        referee.setNationality(request.getNationality());
        Referee saved = refereeRepository.save(referee);
        roleProfileEvents.publish(saved.getId().toString(), saved.getName());
        return mapToDTO(saved);
    }

    @CacheEvict(
            value = {"referees", "referees_pages", "referees_name"},
            allEntries = true)
    public void deleteReferee(Long id) {
        if (!refereeRepository.existsById(id))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Referee not found");
        refereeRepository.deleteById(id);
    }

    @Cacheable(value = "referees_pages", key = "#page + '-' + #size")
    public Page<RefereeDTO> getReferees(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return refereeRepository.findAll(pageable).map(this::mapToDTO);
    }
}
