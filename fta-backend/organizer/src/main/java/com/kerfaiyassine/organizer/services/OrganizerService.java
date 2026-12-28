package com.kerfaiyassine.organizer.services;

import com.kerfaiyassine.organizer.dtos.OrganizerDTO;
import com.kerfaiyassine.organizer.entities.Organizer;
import com.kerfaiyassine.organizer.events.RoleProfileEventPublisher;
import com.kerfaiyassine.organizer.repositories.OrganizerRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Slf4j
@Service
public class OrganizerService {

    private final OrganizerRepository organizerRepository;
    private final RoleProfileEventPublisher roleProfileEvents;

    public OrganizerService(OrganizerRepository organizerRepository, RoleProfileEventPublisher roleProfileEvents) {
        this.organizerRepository = organizerRepository;
        this.roleProfileEvents = roleProfileEvents;
    }

    public OrganizerDTO mapToDTO(Organizer organizer) {
        OrganizerDTO organizerDTO = new OrganizerDTO();
        organizerDTO.setId(organizer.getId());
        organizerDTO.setName(organizer.getName());
        return organizerDTO;
    }

    @CacheEvict(
            value = {"builders", "builders_pages"},
            allEntries = true)
    public Organizer addNewOrganizer(String name) {
        Organizer organizer = new Organizer();
        organizer.setName(name);
        Organizer saved = organizerRepository.save(organizer);
        roleProfileEvents.publish(saved.getId().toString(), saved.getName());
        return saved;
    }

    @CacheEvict(
            value = {"builders", "builders_pages"},
            allEntries = true)
    public void updateOrganizer(Long id, String name) {
        Organizer organizer = organizerRepository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Organizer not found"));
        organizer.setName(name);
        Organizer saved = organizerRepository.save(organizer);
        roleProfileEvents.publish(saved.getId().toString(), saved.getName());
    }

    @Cacheable(value = "builders", key = "#id")
    public OrganizerDTO getOrganizerById(Long id) {
        Organizer organizer = organizerRepository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Organizer not found"));
        return mapToDTO(organizer);
    }

    @Cacheable(value = "builders_pages", key = "#page + '-' + #size")
    public Page<OrganizerDTO> getOrganizers(int size, int page) {
        Pageable pageable = PageRequest.of(page, size);
        return organizerRepository.findAll(pageable).map(this::mapToDTO);
    }

    @CacheEvict(
            value = {"builders", "builders_pages"},
            allEntries = true)
    public void deleteOrganizer(Long id) {
        if (!organizerRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Organizer not found");
        }
        organizerRepository.deleteById(id);
    }
}
