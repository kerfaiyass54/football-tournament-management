package com.kerfaiyassine.player.services;

import com.kerfaiyassine.player.dtos.ContractSigningRequest;
import com.kerfaiyassine.player.entities.Contract;
import com.kerfaiyassine.player.entities.Player;
import com.kerfaiyassine.player.enums.ContractStatus;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class ContractSigningService {
    private final MongoTemplate mongoTemplate;

    public Contract createForPlayer(String playerId, ContractSigningRequest request) {
        Player player = requirePlayer(playerId);
        Contract contract = Contract.builder()
                .playerId(playerId)
                .teamId(request.teamId())
                .durationByMonth(request.durationByMonth())
                .yearStart(request.yearStart())
                .renewable(request.renewable())
                .contractType(request.contractType())
                .contractStatus(ContractStatus.NEGOCIATING)
                .price(request.price())
                .salary(request.salary())
                .build();
        Contract saved = mongoTemplate.save(contract);
        if (player.getContractIds() == null) player.setContractIds(new ArrayList<>());
        player.getContractIds().add(saved.getId());
        mongoTemplate.save(player);
        return saved;
    }

    public Contract sign(String playerId, String contractId) {
        requirePlayer(playerId);
        Contract contract = mongoTemplate.findOne(
                Query.query(Criteria.where("_id").is(contractId).and("playerId").is(playerId)), Contract.class);
        if (contract == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Contract not found for player");
        if (contract.getContractStatus() != ContractStatus.NEGOCIATING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only negotiating contracts can be signed");
        }
        contract.setContractStatus(ContractStatus.REMAINING);
        return mongoTemplate.save(contract);
    }

    public Contract getById(String playerId, String contractId) {
        Contract contract = mongoTemplate.findOne(
                Query.query(Criteria.where("_id").is(contractId).and("playerId").is(playerId)), Contract.class);
        if (contract == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Contract not found for player");
        return contract;
    }

    public List<Contract> findByPlayer(String playerId) {
        requirePlayer(playerId);
        return mongoTemplate.find(Query.query(Criteria.where("playerId").is(playerId)), Contract.class);
    }

    public Page<Contract> findByTeam(String teamId, Pageable pageable) {
        if (teamId == null || teamId.isBlank())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "teamId is required");
        Query query = Query.query(Criteria.where("teamId").is(teamId));
        long total = mongoTemplate.count(query, Contract.class);
        query.with(pageable);
        return new PageImpl<>(mongoTemplate.find(query, Contract.class), pageable, total);
    }

    private Player requirePlayer(String playerId) {
        Player player = mongoTemplate.findById(playerId, Player.class);
        if (player == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found");
        return player;
    }
}
