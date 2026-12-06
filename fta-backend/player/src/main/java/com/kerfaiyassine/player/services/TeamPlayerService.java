package com.kerfaiyassine.player.services;

import com.kerfaiyassine.player.dtos.ContractRenewalRequest;
import com.kerfaiyassine.player.dtos.PlayerDTO;
import com.kerfaiyassine.player.entities.Contract;
import com.kerfaiyassine.player.entities.Player;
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
public class TeamPlayerService {
    private final MongoTemplate mongoTemplate;
    private final PlayerService playerService;

    public Page<PlayerDTO> getPlayersOfTeam(String teamId, Pageable pageable) {
        if (teamId == null || teamId.isBlank())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "teamId is required");
        Query query = Query.query(Criteria.where("teamId").is(teamId));
        long total = mongoTemplate.count(query, Player.class);
        query.with(pageable);
        List<PlayerDTO> content = mongoTemplate.find(query, Player.class).stream()
                .map(playerService::mapToDTO)
                .toList();
        return new PageImpl<>(content, pageable, total);
    }

    public PlayerDTO getPlayer(String playerId) {
        Player player = mongoTemplate.findById(playerId, Player.class);
        if (player == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found");
        return playerService.mapToDTO(player);
    }

    public List<Contract> getContracts(String playerId) {
        Player player = mongoTemplate.findById(playerId, Player.class);
        if (player == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found");
        Query query = Query.query(Criteria.where("playerId").is(playerId));
        return mongoTemplate.find(query, Contract.class);
    }

    public Contract renewContract(String playerId, String contractId, ContractRenewalRequest request) {
        Player player = mongoTemplate.findById(playerId, Player.class);
        if (player == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found");
        Contract contract = mongoTemplate.findOne(
                Query.query(Criteria.where("_id").is(contractId).and("playerId").is(playerId)), Contract.class);
        if (contract == null)
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Contract not found for this player");
        if (!Boolean.TRUE.equals(contract.getRenewable())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This contract is not renewable");
        }
        if (request.yearStart() < contract.getYearStart()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Renewal start year cannot precede the current contract");
        }
        contract.setDurationByMonth(request.durationByMonth());
        contract.setYearStart(request.yearStart());
        return mongoTemplate.save(contract);
    }
}
