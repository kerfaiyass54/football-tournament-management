package com.kerfaiyassine.manager.dtos;

import java.util.List;

public record ManagerTeamWorkspaceResponse(String teamId, String teamName, String city, List<PlayerSummary> players) {
    public record PlayerSummary(
            String id,
            String name,
            Integer number,
            String position,
            Integer age,
            String nationality,
            String situation,
            Integer ability) {}
}
