package com.kerfaiyassine.manager.services;

import com.kerfaiyassine.manager.dtos.ManagerOfferRequest;
import com.kerfaiyassine.manager.entities.Career;
import com.kerfaiyassine.manager.entities.Manager;
import com.kerfaiyassine.manager.entities.ManagerOffer;
import com.kerfaiyassine.manager.enums.ManagerOfferStatus;
import com.kerfaiyassine.manager.repositories.ManagerOfferRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ManagerOfferService {
    private final ManagerOfferRepository offerRepository;
    private final MongoTemplate mongoTemplate;
    private final RestClient.Builder restClientBuilder;

    @Value("${services.team.base-url:http://localhost:8054}")
    private String teamBaseUrl;

    public ManagerOffer create(ManagerOfferRequest request) {
        requireManager(request.managerId());
        restClientBuilder.build().get().uri(teamBaseUrl + "/team/{id}", request.teamId()).retrieve().toBodilessEntity();
        ManagerOffer offer = ManagerOffer.builder().managerId(request.managerId()).teamId(request.teamId())
                .duration(request.duration()).yearStart(request.yearStart()).salary(request.salary())
                .renewable(request.renewable()).status(ManagerOfferStatus.PENDING).createdAt(Instant.now()).build();
        return offerRepository.save(offer);
    }

    public List<ManagerOffer> byManager(String managerId) {
        requireManager(managerId);
        return offerRepository.findByManagerIdOrderByCreatedAtDesc(managerId);
    }

    public List<ManagerOffer> byTeam(String teamId) {
        return offerRepository.findByTeamIdOrderByCreatedAtDesc(teamId);
    }

    public ManagerOffer decide(String managerId, String offerId, ManagerOfferStatus decision) {
        if (decision != ManagerOfferStatus.ACCEPTED && decision != ManagerOfferStatus.REJECTED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Decision must be ACCEPTED or REJECTED");
        }
        requireManager(managerId);
        ManagerOffer offer = offerRepository.findById(offerId)
                .filter(item -> managerId.equals(item.getManagerId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Offer not found for manager"));
        if (offer.getStatus() != ManagerOfferStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Offer has already been decided");
        }
        offer.setStatus(decision);
        offer.setDecidedAt(Instant.now());
        ManagerOffer saved = offerRepository.save(offer);
        if (decision == ManagerOfferStatus.ACCEPTED) {
            Career career = Career.builder().managerId(offer.getManagerId()).teamId(offer.getTeamId())
                    .duration(offer.getDuration()).yearStart(offer.getYearStart()).renewable(offer.getRenewable())
                    .build();
            mongoTemplate.save(career);
        }
        return saved;
    }

    public List<Career> careerHistory(String managerId) {
        requireManager(managerId);
        return mongoTemplate.find(Query.query(Criteria.where("managerId").is(managerId)).with(
                org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "yearStart")), Career.class);
    }

    public Career getCareer(String managerId, String careerId) {
        requireManager(managerId);
        Career career = mongoTemplate.findOne(Query.query(Criteria.where("_id").is(careerId).and("managerId").is(managerId)), Career.class);
        if (career == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Career record not found for manager");
        return career;
    }

    private Manager requireManager(String id) {
        Manager manager = mongoTemplate.findById(id, Manager.class);
        if (manager == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Manager not found");
        return manager;
    }
}
