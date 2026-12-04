package com.kerfaiyassine.manager.services;

import com.kerfaiyassine.manager.entities.Manager;
import lombok.RequiredArgsConstructor;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;

@Service
@RequiredArgsConstructor
public class ManagerTeamAssignmentService {
    private final MongoTemplate mongoTemplate;

    public Manager assign(String managerId, String teamId) {
        Manager manager = requireManager(managerId);
        if (manager.getTeamIds() == null) manager.setTeamIds(new ArrayList<>());
        if (!manager.getTeamIds().contains(teamId)) manager.getTeamIds().add(teamId);
        return mongoTemplate.save(manager);
    }

    public Manager unassign(String managerId, String teamId) {
        Manager manager = requireManager(managerId);
        if (manager.getTeamIds() != null) manager.getTeamIds().remove(teamId);
        return mongoTemplate.save(manager);
    }

    private Manager requireManager(String id) {
        Manager manager = mongoTemplate.findById(id, Manager.class);
        if (manager == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Manager not found");
        return manager;
    }
}
