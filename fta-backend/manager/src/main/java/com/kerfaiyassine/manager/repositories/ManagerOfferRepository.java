package com.kerfaiyassine.manager.repositories;

import com.kerfaiyassine.manager.entities.ManagerOffer;
import com.kerfaiyassine.manager.enums.ManagerOfferStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ManagerOfferRepository extends MongoRepository<ManagerOffer, String> {
    List<ManagerOffer> findByManagerIdOrderByCreatedAtDesc(String managerId);
    List<ManagerOffer> findByTeamIdOrderByCreatedAtDesc(String teamId);
    List<ManagerOffer> findByManagerIdAndStatus(String managerId, ManagerOfferStatus status);
}
