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
@Service @RequiredArgsConstructor
public class SupporterPortalService {
 private final SupporterRepository supporters; private final LocationRepository locations; private final RestClient.Builder clients;
 @Value("${services.match.url:http://localhost:8057}") private String matchUrl;
 @Value("${services.tournament.url:http://localhost:8056}") private String tournamentUrl;
 @Value("${services.team.url:http://localhost:8054}") private String teamUrl;
 @Value("${services.ticket.url:http://localhost:8058}") private String ticketUrl;
 public SupporterProfileDTO profile(String id){Supporter s=getSupporter(id);Location l=s.getLocationId()==null?null:locations.findById(s.getLocationId()).orElse(null);return new SupporterProfileDTO(s.getId(),s.getName(),s.getAge(),s.getNationality(),s.getLocationId(),l);}
 public SupporterProfileDTO update(String id,SupporterUpdateRequest r){Supporter s=getSupporter(id);Location next=locations.findById(r.locationId()).orElseThrow(()->new ResponseStatusException(HttpStatus.BAD_REQUEST,"Location not found"));String previous=s.getLocationId();s.setName(r.name());s.setAge(r.age());s.setNationality(r.nationality());s.setLocationId(next.getId());supporters.save(s);refreshLocationCount(previous);refreshLocationCount(next.getId());return profile(id);}
 public SupporterProfileDTO updateLocation(String id,LocationUpdateRequest r){Supporter s=getSupporter(id);Location next=locations.findById(r.locationId()).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Location not found"));String previous=s.getLocationId();s.setLocationId(next.getId());supporters.save(s);refreshLocationCount(previous);refreshLocationCount(next.getId());return profile(id);}
 public List<Location> locations(){return locations.findAll();}
 public Location location(String id){return locations.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Location not found"));}
 public JsonNode matches(){return get(matchUrl,"/matches");}
 public JsonNode tournaments(){return get(tournamentUrl,"/tournaments");}
 public JsonNode teams(int page,int size){try{return clients.baseUrl(teamUrl).build().get().uri(uri->uri.path("/team").queryParam("page",page).queryParam("size",size).build()).retrieve().body(JsonNode.class);}catch(Exception e){throw unavailable("Team");}}
 public JsonNode buyTicket(String supporterId,String ticketId,TicketPurchaseRequest r){getSupporter(supporterId);try{return clients.baseUrl(ticketUrl).build().post().uri("/tickets/{ticketId}/buy",ticketId).body(new TicketPurchasePayload(supporterId,r.date(),r.quantity())).retrieve().body(JsonNode.class);}catch(org.springframework.web.client.HttpClientErrorException e){throw new ResponseStatusException(e.getStatusCode(),"Ticket purchase was rejected: "+e.getStatusText());}catch(Exception e){throw unavailable("Ticket");}}
 private JsonNode get(String url,String path){try{return clients.baseUrl(url).build().get().uri(path).retrieve().body(JsonNode.class);}catch(Exception e){throw unavailable("Remote");}}
 private Supporter getSupporter(String id){return supporters.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Supporter not found"));}
 private void refreshLocationCount(String id){if(id==null)return;locations.findById(id).ifPresent(l->{l.setNumber(Math.toIntExact(supporters.countByLocationId(id)));locations.save(l);});}
 private ResponseStatusException unavailable(String service){return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,service+" service is unavailable");}
 private record TicketPurchasePayload(String supporterId,java.time.LocalDate date,Integer quantity){}
}
