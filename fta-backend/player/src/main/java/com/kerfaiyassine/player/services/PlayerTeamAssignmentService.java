package com.kerfaiyassine.player.services;

import com.kerfaiyassine.player.entities.Player;
import com.kerfaiyassine.player.events.PlayerEventPublisher;
import lombok.RequiredArgsConstructor;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class PlayerTeamAssignmentService {
    private final MongoTemplate mongoTemplate;
    private final PlayerEventPublisher eventPublisher;

    public Player assign(String playerId, String teamId) {
        Player player = requirePlayer(playerId);
        if (player.getTeamId() != null && !player.getTeamId().equals(teamId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Player is already assigned to another team");
        }
        player.setTeamId(teamId);
        Player saved = mongoTemplate.save(player);
        eventPublisher.publish("PLAYER_UPDATED", saved);
        return saved;
    }

    public void unassign(String playerId, String teamId) {
        Player player = requirePlayer(playerId);
        if (!teamId.equals(player.getTeamId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Player is not assigned to this team");
        }
        player.setTeamId(null);
        Player saved = mongoTemplate.save(player);
        eventPublisher.publish("PLAYER_UPDATED", saved);
    }

    private Player requirePlayer(String id) {
        Player player = mongoTemplate.findById(id, Player.class);
        if (player == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found");
        return player;
    }
}
