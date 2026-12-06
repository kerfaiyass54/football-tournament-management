package com.kerfaiyassine.ticket.repositories;

import com.kerfaiyassine.ticket.entities.Ticket;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface TicketRepository extends MongoRepository<Ticket, String> {
    List<Ticket> findByMatchId(String matchId);
}
