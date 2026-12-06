package com.kerfaiyassine.player.events;

import com.kerfaiyassine.player.entities.Player;
import java.time.Instant;

public record PlayerChangedEvent(
        String eventId,
        String eventType,
        String playerId,
        String teamId,
        String name,
        int age,
        String nationality,
        String position,
        Integer ability,
        double marketValue,
        double height,
        double weight,
        String status,
        int yearOfBirth,
        int number,
        Instant occurredAt) {
    public static PlayerChangedEvent from(String eventType, Player player) {
        return new PlayerChangedEvent(
                java.util.UUID.randomUUID().toString(),
                eventType,
                player.getId(),
                player.getTeamId(),
                player.getName(),
                player.getAge() != null ? player.getAge() : java.time.Year.now().getValue() - player.getYearOfBirth(),
                player.getNationality(),
                player.getPosition() == null ? null : player.getPosition().name(),
                player.getAbility(),
                player.getMarketValue(),
                player.getHeight(),
                player.getWeight(),
                player.getStatus() == null ? null : player.getStatus().name(),
                player.getYearOfBirth(),
                player.getNumber(),
                Instant.now());
    }
}
