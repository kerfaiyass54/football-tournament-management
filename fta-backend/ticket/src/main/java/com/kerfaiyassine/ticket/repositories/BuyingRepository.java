package com.kerfaiyassine.ticket.repositories;
import com.kerfaiyassine.ticket.entities.Buying;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
public interface BuyingRepository extends MongoRepository<Buying,String>{ List<Buying> findBySupporterId(String supporterId); List<Buying> findByTicketId(String ticketId); }
