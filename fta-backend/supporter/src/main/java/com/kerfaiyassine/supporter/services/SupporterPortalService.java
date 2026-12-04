package com.kerfaiyassine.supporter.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.supporter.DTOs.*;
import com.kerfaiyassine.supporter.entities.*;
import com.kerfaiyassine.supporter.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SupporterPortalService {
    private final SupporterRepository supporters;
    private final LocationRepository locations;
    private final RestClient.Builder clients;

    @Value("${services.match.url:http://localhost:8057}") private String matchUrl;
    @Value("${services.tournament.url:http://localhost:8056}") private String tournamentUrl;
    @Value("${services.team.url:http://localhost:8054}") private String teamUrl;
    @Value("${services.ticket.url:http://localhost:8058}") private String ticketUrl;

    public SupporterProfileDTO profile(String id) {
        Supporter supporter = getSupporter(id);
        Location location = supporter.getLocationId() == null ? null :
                locations.findById(supporter.getLocationId()).orElse(null);
        return new SupporterProfileDTO(supporter.getId(), supporter.getName(), supporter.getAge(),
                supporter.getNationality(), supporter.getLocationId(), location);
    }

    public SupporterProfileDTO update(String id, SupporterUpdateRequest request) {
        Supporter supporter = getSupporter(id);
        Location location = locations.findById(request.locationId()).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.BAD_REQUEST, "Location not found"));
        supporter.setName(request.name());
        supporter.setAge(request.age());
        supporter.setNationality(request.nationality());
        supporter.setLocationId(location.getId());
        supporters.save(supporter);
        return profile(id);
    }

    public SupporterProfileDTO updateLocation(String id, LocationUpdateRequest request) {
        Supporter supporter = getSupporter(id);
        Location location = locations.findById(request.locationId()).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Location not found"));
        supporter.setLocationId(location.getId());
        supporters.save(supporter);
        return profile(id);
    }

    public List<Location> locations() { return locations.findAll(); }

    public Location location(String id) {
        return locations.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Location not found"));
    }

    public JsonNode matches() { return get(matchUrl, "/matches"); }
    public JsonNode tournaments() { return get(tournamentUrl, "/tournaments"); }

    public JsonNode teams(int page, int size) {
        try {
            return clients.baseUrl(teamUrl).build().get()
                    .uri(uri -> uri.path("/team").queryParam("page", page).queryParam("size", size).build())
                    .retrieve().body(JsonNode.class);
        } catch (Exception ex) {
            throw unavailable("Team");
        }
    }

    public JsonNode buyTicket(String supporterId, String ticketId, TicketPurchaseRequest request) {
        getSupporter(supporterId);
        try {
            return clients.baseUrl(ticketUrl).build().post()
                    .uri("/tickets/{ticketId}/buy", ticketId)
                    .body(new TicketPurchasePayload(supporterId, request.date(), request.quantity()))
                    .retrieve().body(JsonNode.class);
        } catch (org.springframework.web.client.HttpClientErrorException ex) {
            throw new ResponseStatusException(ex.getStatusCode(), "Ticket purchase was rejected: " + ex.getStatusText());
        } catch (Exception ex) {
            throw unavailable("Ticket");
        }
    }

    private JsonNode get(String baseUrl, String path) {
        try {
            return clients.baseUrl(baseUrl).build().get().uri(path).retrieve().body(JsonNode.class);
        } catch (Exception ex) {
            throw unavailable("Remote");
        }
    }

    private Supporter getSupporter(String id) {
        return supporters.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Supporter not found"));
    }

    private ResponseStatusException unavailable(String service) {
        return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, service + " service is unavailable");
    }

    private record TicketPurchasePayload(String supporterId, java.time.LocalDate date, Integer quantity) {}
}
