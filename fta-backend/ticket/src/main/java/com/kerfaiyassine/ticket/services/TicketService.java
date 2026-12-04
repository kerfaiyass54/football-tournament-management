package com.kerfaiyassine.ticket.services;
import com.fasterxml.jackson.databind.JsonNode;
import com.kerfaiyassine.ticket.dtos.BuyTicketRequest;
import com.kerfaiyassine.ticket.entities.*;
import com.kerfaiyassine.ticket.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.query.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;
@Service @RequiredArgsConstructor
public class TicketService {
 private final TicketRepository tickets; private final BuyingRepository buyings; private final MongoTemplate mongo; private final RestClient.Builder clients;
 @Value("${services.match.url:http://localhost:8057}") private String matchUrl;
 public Ticket create(Ticket t){validateMatch(t.getMatchId());t.setId(null);t.setBuyingIds(new ArrayList<>());return tickets.save(t);}
 public Ticket get(String id){return tickets.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Ticket not found"));}
 public List<Ticket> all(){return tickets.findAll();}
 public List<Ticket> byMatch(String id){validateMatch(id);return tickets.findByMatchId(id);}
 public Ticket update(String id,Ticket r){Ticket c=get(id);if(!Objects.equals(c.getMatchId(),r.getMatchId()))validateMatch(r.getMatchId());int sold=c.getBuyingIds()==null?0:c.getBuyingIds().size();if(r.getQuantity()==null||r.getQuantity()<sold)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Quantity cannot be lower than tickets already sold");c.setPrice(r.getPrice());c.setQuantity(r.getQuantity());c.setMatchId(r.getMatchId());return tickets.save(c);}
 public Buying buy(String id,BuyTicketRequest r){get(id);Query q=Query.query(Criteria.where("_id").is(id).and("quantity").gte(r.quantity()));Ticket reserved=mongo.findAndModify(q,new Update().inc("quantity",-r.quantity()),FindAndModifyOptions.options().returnNew(true),Ticket.class);if(reserved==null)throw new ResponseStatusException(HttpStatus.CONFLICT,"Not enough tickets available");try{Buying b=buyings.save(Buying.builder().date(r.date()).supporterId(r.supporterId()).ticketId(id).build());if(reserved.getBuyingIds()==null)reserved.setBuyingIds(new ArrayList<>());reserved.getBuyingIds().add(b.getId());tickets.save(reserved);return b;}catch(RuntimeException e){mongo.updateFirst(Query.query(Criteria.where("_id").is(id)),new Update().inc("quantity",r.quantity()),Ticket.class);throw e;}}
 private void validateMatch(String id){if(id==null||id.isBlank())throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"matchId is required");try{clients.baseUrl(matchUrl).build().get().uri("/matches/{id}",id).retrieve().body(JsonNode.class);}catch(Exception e){throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Match does not exist or Match service is unavailable");}}
}
