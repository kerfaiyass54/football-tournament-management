package com.kerfaiyassine.team.services;

import com.kerfaiyassine.team.entities.Team;
import com.kerfaiyassine.team.repositories.TeamRepository;
import java.util.ArrayList;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class TeamRelationshipService {
    private final TeamRepository teamRepository;
    private final RestClient.Builder restClientBuilder;

    @Value("${services.player.base-url:http://localhost:8051}")
    private String playerUrl;

    @Value("${services.manager.base-url:http://localhost:8052}")
    private String managerUrl;

    @Value("${services.stadium.base-url:http://localhost:8059}")
    private String stadiumUrl;

    public Team linkPlayer(String teamId, String playerId) {
        Team team = requireTeam(teamId);
        restClientBuilder
                .build()
                .put()
                .uri(playerUrl + "/player/{playerId}/team/{teamId}", playerId, teamId)
                .retrieve()
                .toBodilessEntity();
        if (team.getPlayerIds() == null) team.setPlayerIds(new ArrayList<>());
        if (!team.getPlayerIds().contains(playerId)) team.getPlayerIds().add(playerId);
        return teamRepository.save(team);
    }

    public Team unlinkPlayer(String teamId, String playerId) {
        Team team = requireTeam(teamId);
        restClientBuilder
                .build()
                .delete()
                .uri(playerUrl + "/player/{playerId}/team/{teamId}", playerId, teamId)
                .retrieve()
                .toBodilessEntity();
        if (team.getPlayerIds() != null) team.getPlayerIds().remove(playerId);
        return teamRepository.save(team);
    }

    public Team linkManager(String teamId, String managerId) {
        Team team = requireTeam(teamId);
        restClientBuilder
                .build()
                .put()
                .uri(managerUrl + "/manager/{managerId}/teams/{teamId}", managerId, teamId)
                .retrieve()
                .toBodilessEntity();
        if (team.getManagerIds() == null) team.setManagerIds(new ArrayList<>());
        if (!team.getManagerIds().contains(managerId)) team.getManagerIds().add(managerId);
        return teamRepository.save(team);
    }

    public Team unlinkManager(String teamId, String managerId) {
        Team team = requireTeam(teamId);
        restClientBuilder
                .build()
                .delete()
                .uri(managerUrl + "/manager/{managerId}/teams/{teamId}", managerId, teamId)
                .retrieve()
                .toBodilessEntity();
        if (team.getManagerIds() != null) team.getManagerIds().remove(managerId);
        return teamRepository.save(team);
    }

    public Team linkStadium(String teamId, String stadiumId) {
        Team team = requireTeam(teamId);
        restClientBuilder
                .build()
                .put()
                .uri(stadiumUrl + "/stadiums/{stadiumId}/team/{teamId}", stadiumId, teamId)
                .retrieve()
                .toBodilessEntity();
        team.setStadiumId(stadiumId);
        return teamRepository.save(team);
    }

    public Team unlinkStadium(String teamId, String stadiumId) {
        Team team = requireTeam(teamId);
        restClientBuilder
                .build()
                .delete()
                .uri(stadiumUrl + "/stadiums/{stadiumId}/team/{teamId}", stadiumId, teamId)
                .retrieve()
                .toBodilessEntity();
        if (stadiumId.equals(team.getStadiumId())) team.setStadiumId(null);
        return teamRepository.save(team);
    }

    private Team requireTeam(String id) {
        return teamRepository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Team not found"));
    }
}
