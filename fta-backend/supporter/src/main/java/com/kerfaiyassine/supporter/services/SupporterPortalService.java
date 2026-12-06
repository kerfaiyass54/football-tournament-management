package com.kerfaiyassine.supporter.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.kerfaiyassine.supporter.DTOs.*;
import com.kerfaiyassine.supporter.entities.*;
import com.kerfaiyassine.supporter.repositories.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class SupporterPortalService {
    private final SupporterRepository supporters;
    private final LocationRepository locations;
    private final RestClient.Builder clients;
    private final ObjectMapper objectMapper;

    @Value("${services.match.url:http://localhost:8057}")
    private String matchUrl;

    @Value("${services.tournament.url:http://localhost:8056}")
    private String tournamentUrl;

    @Value("${services.team.url:http://localhost:8054}")
    private String teamUrl;

    @Value("${services.ticket.url:http://localhost:8058}")
    private String ticketUrl;

    @Value("${services.stadium.url:http://localhost:8059}")
    private String stadiumUrl;

    @Value("${services.organizer.url:http://localhost:8084}")
    private String organizerUrl;

    public SupporterProfileDTO profile(String id) {
        Supporter s = getSupporter(id);
        Location l = s.getLocationId() == null
                ? null
                : locations.findById(s.getLocationId()).orElse(null);
        return new SupporterProfileDTO(s.getId(), s.getName(), s.getAge(), s.getNationality(), s.getLocationId(), l);
    }

    public SupporterProfileDTO update(String id, SupporterUpdateRequest r) {
        Supporter s = getSupporter(id);
        Location next = locations
                .findById(r.locationId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Location not found"));
        s.setName(r.name());
        s.setAge(r.age());
        s.setNationality(r.nationality());
        s.setLocationId(next.getId());
        supporters.save(s);
        return profile(id);
    }

    public SupporterProfileDTO updateLocation(String id, LocationUpdateRequest r) {
        Supporter s = getSupporter(id);
        Location next = locations
                .findById(r.locationId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Location not found"));
        String previous = s.getLocationId();
        s.setLocationId(next.getId());
        supporters.save(s);
        return profile(id);
    }

    public List<Location> locations() {
        return locations.findAll();
    }

    public Location location(String id) {
        return locations
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Location not found"));
    }

    public JsonNode matches() {
        return get(matchUrl, "/matches");
    }

    public JsonNode tournaments() {
        return get(tournamentUrl, "/tournaments");
    }

    public List<JsonNode> matchDetails() {
        JsonNode rows = get(matchUrl, "/matches");
        if (rows == null || !rows.isArray()) return List.of();
        List<JsonNode> result = new ArrayList<>();
        for (JsonNode match : rows) {
            ObjectNode item = objectMapper.createObjectNode();
            item.put("id", match.path("id").asText());
            String home = name(teamUrl, "/team/{id}", match.path("homeTeamId").asText(), "Home team");
            String away = name(teamUrl, "/team/{id}", match.path("awayTeamId").asText(), "Away team");
            item.put("homeTeamName", home);
            item.put("awayTeamName", away);
            item.put(
                    "tournamentName",
                    name(
                            tournamentUrl,
                            "/tournaments/{id}",
                            match.path("tournamentId").asText(),
                            "Competition"));
            item.put(
                    "venueName",
                    name(stadiumUrl, "/stadiums/{id}", match.path("stadiumId").asText(), "Venue not assigned"));
            item.put("date", match.path("date").asText());
            item.put("time", match.path("time").asText());
            item.put("status", match.path("status").asText());
            result.add(item);
        }
        return List.copyOf(result);
    }

    public List<JsonNode> tournamentDetails() {
        JsonNode rows = get(tournamentUrl, "/tournaments");
        if (rows == null || !rows.isArray()) return List.of();
        List<JsonNode> result = new ArrayList<>();
        for (JsonNode tournament : rows) {
            ObjectNode item = objectMapper.createObjectNode();
            item.put("id", tournament.path("id").asText());
            item.put("name", tournament.path("name").asText());
            item.put("format", tournament.path("format").asText());
            item.put("status", tournament.path("status").asText());
            item.put("dateStart", tournament.path("dateStart").asText());
            item.put("dateEnd", tournament.path("dateEnd").asText());
            item.put("teamCount", tournament.path("teamIds").size());
            item.put(
                    "organizerName",
                    name(
                            organizerUrl,
                            "/organizer/{id}",
                            tournament.path("organizerId").asText(),
                            "Organizer unavailable"));
            result.add(item);
        }
        return List.copyOf(result);
    }

    public JsonNode teams(int page, int size) {
        try {
            return clients.baseUrl(teamUrl)
                    .build()
                    .get()
                    .uri(uri -> uri.path("/team")
                            .queryParam("page", page)
                            .queryParam("size", size)
                            .build())
                    .retrieve()
                    .body(JsonNode.class);
        } catch (Exception e) {
            throw unavailable("Team");
        }
    }

    public List<JsonNode> availableTickets() {
        JsonNode inventory = get(ticketUrl, "/tickets");
        if (inventory == null || !inventory.isArray()) return List.of();
        List<JsonNode> result = new ArrayList<>();
        for (JsonNode ticket : inventory) {
            String matchId = ticket.path("matchId").asText();
            if (matchId.isBlank()) continue;
            JsonNode match = safeGet(matchUrl, "/matches/" + matchId);
            if (match == null) continue;
            ObjectNode item = objectMapper.createObjectNode();
            item.put("id", ticket.path("id").asText());
            String home = name(teamUrl, "/team/{id}", match.path("homeTeamId").asText(), "Home team");
            String away = name(teamUrl, "/team/{id}", match.path("awayTeamId").asText(), "Away team");
            item.put("homeTeam", home);
            item.put("awayTeam", away);
            item.put("match", home + " vs " + away);
            item.put(
                    "competition",
                    name(
                            tournamentUrl,
                            "/tournaments/{id}",
                            match.path("tournamentId").asText(),
                            "Competition"));
            item.put(
                    "venue",
                    name(stadiumUrl, "/stadiums/{id}", match.path("stadiumId").asText(), "Venue not assigned"));
            item.put("date", match.path("date").asText());
            item.put("kickoff", match.path("time").asText());
            item.put("price", ticket.path("price").decimalValue().toPlainString());
            int quantity = ticket.path("quantity").asInt();
            int sold = ticket.path("soldQuantity").asInt();
            item.put("available", Math.max(0, quantity - sold));
            item.put("category", "Standard");
            result.add(item);
        }
        return List.copyOf(result);
    }

    public JsonNode buyTicket(String supporterId, String ticketId, TicketPurchaseRequest r) {
        getSupporter(supporterId);
        try {
            return clients.baseUrl(ticketUrl)
                    .build()
                    .post()
                    .uri("/tickets/{ticketId}/buy", ticketId)
                    .body(Map.of("supporterId", supporterId, "date", r.date(), "quantity", r.quantity()))
                    .retrieve()
                    .body(JsonNode.class);
        } catch (org.springframework.web.client.HttpClientErrorException e) {
            throw new ResponseStatusException(e.getStatusCode(), "Ticket purchase was rejected: " + e.getStatusText());
        } catch (Exception e) {
            throw unavailable("Ticket");
        }
    }

    private String name(String base, String path, String id, String fallback) {
        if (id == null || id.isBlank()) return fallback;
        try {
            JsonNode node =
                    clients.build().get().uri(base + path, id).retrieve().body(JsonNode.class);
            String value = node == null ? "" : node.path("name").asText();
            return value.isBlank() ? fallback : value;
        } catch (Exception e) {
            return fallback;
        }
    }

    private JsonNode safeGet(String base, String path) {
        try {
            return clients.baseUrl(base).build().get().uri(path).retrieve().body(JsonNode.class);
        } catch (Exception e) {
            return null;
        }
    }

    private JsonNode get(String url, String path) {
        try {
            return clients.baseUrl(url).build().get().uri(path).retrieve().body(JsonNode.class);
        } catch (Exception e) {
            throw unavailable("Remote");
        }
    }

    private Supporter getSupporter(String id) {
        return supporters
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Supporter not found"));
    }

    private ResponseStatusException unavailable(String service) {
        return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, service + " service is unavailable");
    }
}
