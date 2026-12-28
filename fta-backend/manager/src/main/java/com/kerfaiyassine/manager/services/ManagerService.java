package com.kerfaiyassine.manager.services;

import com.kerfaiyassine.manager.dtos.ManagerCreationDTO;
import com.kerfaiyassine.manager.dtos.ManagerDTO;
import com.kerfaiyassine.manager.dtos.ManagerStatusDTO;
import com.kerfaiyassine.manager.entities.Manager;
import com.kerfaiyassine.manager.events.RoleProfileEventPublisher;
import com.kerfaiyassine.manager.enums.ManagerStatus;
import com.kerfaiyassine.manager.repositories.ManagerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ManagerService {
    private final ManagerRepository managerRepository;
    private final RoleProfileEventPublisher roleProfileEvents;

    private ManagerDTO mapToDTO(Manager manager) {
        return new ManagerDTO(
                manager.getId(),
                manager.getName(),
                manager.getYearOfBirth() == null ? 0 : manager.getYearOfBirth(),
                manager.getStatus(),
                manager.getNationality());
    }

    private ManagerStatusDTO mapToStatusDTO(Manager manager) {
        return new ManagerStatusDTO(manager.getStatus(), manager.getName());
    }

    @CacheEvict(
            value = {"managers", "managers_pages", "managers_by_nationality", "managers_status", "managers_count"},
            allEntries = true)
    public ManagerDTO addManager(ManagerCreationDTO request) {
        Manager manager = Manager.builder()
                .name(request.getName())
                .yearOfBirth(request.getYearOfBirth())
                .nationality(request.getNationality())
                .status(ManagerStatus.FREE)
                .careerStatus("AVAILABLE")
                .build();
        Manager saved = managerRepository.save(manager);
        roleProfileEvents.publish(saved.getId(), saved.getName());
        return mapToDTO(saved);
    }

    @CacheEvict(
            value = {"managers", "managers_pages", "managers_by_nationality", "managers_status", "managers_count"},
            allEntries = true)
    public ManagerDTO updateManager(String id, ManagerCreationDTO request) {
        Manager manager = managerRepository
                .findById(id)
                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                        org.springframework.http.HttpStatus.NOT_FOUND, "Manager not found"));
        manager.setName(request.getName());
        manager.setYearOfBirth(request.getYearOfBirth());
        manager.setNationality(request.getNationality());
        Manager saved = managerRepository.save(manager);
        roleProfileEvents.publish(saved.getId(), saved.getName());
        return mapToDTO(saved);
    }

    @CacheEvict(
            value = {"managers", "managers_pages", "managers_by_nationality", "managers_status", "managers_count"},
            allEntries = true)
    public void deleteManager(String id) {
        if (!managerRepository.existsById(id)) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.NOT_FOUND, "Manager not found");
        }
        managerRepository.deleteById(id);
    }

    @Cacheable(value = "managers", key = "#id")
    public ManagerDTO getManager(String id) {
        return managerRepository.findById(id).map(this::mapToDTO).orElse(null);
    }

    @Cacheable(value = "managers_pages", key = "#page + '-' + #size")
    public Page<ManagerDTO> getManagers(int page, int size) {
        return managerRepository.findAll(PageRequest.of(page, size)).map(this::mapToDTO);
    }

    @Cacheable(value = "managers_by_nationality", key = "#nationality + '-' + #page + '-' + #size")
    public Page<ManagerDTO> getManagersByNationality(String nationality, int page, int size) {
        return managerRepository
                .findManagersByNationality(nationality, PageRequest.of(page, size))
                .map(this::mapToDTO);
    }

    @Cacheable(value = "managers_status", key = "#page + '-' + #size")
    public Page<ManagerStatusDTO> getManagersWithStatus(int page, int size) {
        return managerRepository.findAll(PageRequest.of(page, size)).map(this::mapToStatusDTO);
    }

    @Cacheable(value = "managers_count", key = "#managerStatus")
    public Integer numberOfManagerByStatus(ManagerStatus managerStatus) {
        return managerRepository.findManagersByStatus(managerStatus).size();
    }

    @CacheEvict(
            value = {"managers", "managers_pages", "managers_by_nationality", "managers_status", "managers_count"},
            allEntries = true)
    public void changeStatus(String id, ManagerStatus status) {
        Manager manager = managerRepository
                .findById(id)
                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                        org.springframework.http.HttpStatus.NOT_FOUND, "Manager not found"));
        manager.setStatus(status);
        managerRepository.save(manager);
    }
}
