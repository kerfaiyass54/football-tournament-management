package com.kerfaiyassine.player.services;

import com.kerfaiyassine.player.entities.Player;
import com.kerfaiyassine.player.enums.PlayerSituation;
import com.kerfaiyassine.player.events.PlayerEventPublisher;
import com.kerfaiyassine.player.repositories.PlayerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class PlayerRosterStatusService {
    private final PlayerRepository players;
    private final PlayerEventPublisher events;

    @CacheEvict(
            value = {"players", "players_pages", "players_nationality"},
            allEntries = true)
    public void changeSituation(String playerId, PlayerSituation situation) {
        if (situation != PlayerSituation.LINEUP
                && situation != PlayerSituation.BENCH
                && situation != PlayerSituation.FREE
                && situation != PlayerSituation.AVAILABLE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Only LINEUP, BENCH, AVAILABLE or FREE are valid manager roster decisions");
        }
        Player player = players.findById(playerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found"));
        if (player.getTeamId() == null || player.getTeamId().isBlank()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Player is not assigned to a team");
        }
        player.setLineup(situation);
        Player saved = players.save(player);
        events.publish("PLAYER_SITUATION_CHANGED", saved);
    }

    @CacheEvict(
            value = {"players", "players_pages", "players_nationality"},
            allEntries = true)
    public void release(String playerId) {
        Player player = players.findById(playerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found"));
        if (player.getTeamId() == null || player.getTeamId().isBlank()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Player is already a free agent");
        }
        player.setTeamId(null);
        player.setLineup(PlayerSituation.FREE);
        Player saved = players.save(player);
        events.publish("PLAYER_RELEASED", saved);
    }
}
