package com.kerfaiyassine.ticket.repositories;

import com.kerfaiyassine.ticket.entities.Buying;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface BuyingRepository extends MongoRepository<Buying, String> {
    List<Buying> findBySupporterId(String supporterId);

    List<Buying> findByTicketId(String ticketId);
}
