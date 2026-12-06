package com.kerfaiyassine.ticket.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.ticket.dtos.BuyTicketRequest;
import com.kerfaiyassine.ticket.entities.*;
import com.kerfaiyassine.ticket.repositories.*;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class TicketService {
    private final TicketRepository tickets;
    private final BuyingRepository buyings;
    private final MongoTemplate mongo;
    private final RestClient.Builder clients;

    @Value("${services.match.url:http://localhost:8057}")
    private String matchUrl;

    public Ticket create(Ticket t) {
        validateMatch(t.getMatchId());
        t.setId(null);
        t.setSoldQuantity(0);
        t.setBuyingIds(new ArrayList<>());
        return tickets.save(t);
    }

    public Ticket get(String id) {
        return tickets.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));
    }

    public List<Ticket> all() {
        return tickets.findAll();
    }

    public List<Ticket> byMatch(String id) {
        validateMatch(id);
        return tickets.findByMatchId(id);
    }

    public Ticket update(String id, Ticket r) {
        Ticket c = get(id);
        if (!Objects.equals(c.getMatchId(), r.getMatchId())) validateMatch(r.getMatchId());
        int sold = Optional.ofNullable(c.getSoldQuantity()).orElse(0);
        if (r.getQuantity() == null || r.getQuantity() < sold)
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Total quantity cannot be lower than tickets already sold");
        c.setPrice(r.getPrice());
        c.setQuantity(r.getQuantity());
        c.setMatchId(r.getMatchId());
        return tickets.save(c);
    }

    public Buying buy(String id, BuyTicketRequest r) {
        Ticket current = get(id);
        int sold = Optional.ofNullable(current.getSoldQuantity()).orElse(0);
        if (current.getQuantity() - sold < r.quantity())
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Not enough tickets available");
        Query reserveQuery = Query.query(Criteria.where("_id")
                .is(id)
                .and("quantity")
                .is(current.getQuantity())
                .and("soldQuantity")
                .is(sold));
        Ticket reserved = mongo.findAndModify(
                reserveQuery,
                new Update().inc("soldQuantity", r.quantity()),
                FindAndModifyOptions.options().returnNew(true),
                Ticket.class);
        if (reserved == null)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ticket inventory changed; retry the purchase");
        Buying buying = null;
        try {
            buying = buyings.save(Buying.builder()
                    .date(r.date())
                    .supporterId(r.supporterId())
                    .ticketId(id)
                    .build());
            mongo.updateFirst(
                    Query.query(Criteria.where("_id").is(id)),
                    new Update().push("buyingIds", buying.getId()),
                    Ticket.class);
            return buying;
        } catch (RuntimeException ex) {
            if (buying != null) buyings.deleteById(buying.getId());
            mongo.updateFirst(
                    Query.query(Criteria.where("_id").is(id)),
                    new Update().inc("soldQuantity", -r.quantity()),
                    Ticket.class);
            throw ex;
        }
    }

    private void validateMatch(String id) {
        if (id == null || id.isBlank())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "matchId is required");
        try {
            clients.baseUrl(matchUrl)
                    .build()
                    .get()
                    .uri("/matches/{id}", id)
                    .retrieve()
                    .body(JsonNode.class);
        } catch (Exception e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Match does not exist or Match service is unavailable");
        }
    }
}
