package com.kerfaiyassine.player.services;

import com.kerfaiyassine.player.dtos.PlayerTransferResponse;
import com.kerfaiyassine.player.dtos.TransfertCreateRequest;
import com.kerfaiyassine.player.entities.Contract;
import com.kerfaiyassine.player.entities.Player;
import com.kerfaiyassine.player.entities.Transfert;
import com.kerfaiyassine.player.enums.ContractStatus;
import com.kerfaiyassine.player.enums.TransfertStatus;
import com.kerfaiyassine.player.repositories.ContractRepository;
import com.kerfaiyassine.player.repositories.PlayerRepository;
import com.kerfaiyassine.player.repositories.TransfertRepository;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.CacheManager;
import org.springframework.data.domain.*;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class TransfertService {
    private final TransfertRepository transfertRepository;
    private final ContractRepository contractRepository;
    private final PlayerRepository playerRepository;
    private final MongoTemplate mongoTemplate;
    private final CacheManager cacheManager;
    private final RestClient.Builder restClientBuilder;

    @Value("${services.team.base-url:http://localhost:8054}")
    private String teamBaseUrl;

    public Transfert create(TransfertCreateRequest request) {
        restClientBuilder
                .build()
                .get()
                .uri(teamBaseUrl + "/team/{id}", request.teamId())
                .retrieve()
                .toBodilessEntity();
        Player player = playerRepository
                .findById(request.playerId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found"));
        if (request.teamId().equals(player.getTeamId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Player already belongs to this team");
        }
        boolean pendingOfferExists = transfertRepository
                .findFirstByPlayerIdAndTeamIdOrderByTransferDateDesc(request.playerId(), request.teamId())
                .filter(existing -> existing.getStatus() == TransfertStatus.OPENED
                        || existing.getStatus() == TransfertStatus.PROPOSED
                        || existing.getStatus() == TransfertStatus.NEGOTIATING
                        || existing.getStatus() == TransfertStatus.ACCEPTED)
                .isPresent();
        if (pendingOfferExists)
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "An active offer already exists for this player and team");
        if (request.contractId() != null
                && !request.contractId().isBlank()
                && (player.getContractIds() == null || !player.getContractIds().contains(request.contractId()))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Contract does not belong to this player");
        }
        Transfert transfer = Transfert.builder()
                .playerId(request.playerId())
                .teamId(request.teamId())
                .contractId(request.contractId())
                .transferDate(request.transferDate())
                .transferFee(request.transferFee())
                .currency(request.currency())
                .status(TransfertStatus.OPENED)
                .build();
        Transfert saved = transfertRepository.save(transfer);
        if (player.getTransferIds() == null) player.setTransferIds(new ArrayList<>());
        player.getTransferIds().add(saved.getId());
        playerRepository.save(player);
        return saved;
    }

    public Transfert findById(String transferId) {
        return transfertRepository
                .findById(transferId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Transfer not found"));
    }

    public List<Transfert> findForPlayer(String playerId) {
        if (!playerRepository.existsById(playerId))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found");
        return transfertRepository.findByPlayerIdOrderByTransferDateDesc(playerId);
    }

    public List<PlayerTransferResponse> findPlayerOfferDetails(String playerId) {
        return findForPlayer(playerId).stream()
                .map(transfer -> {
                    String teamName = "Team unavailable";
                    try {
                        var response = restClientBuilder
                                .build()
                                .get()
                                .uri(teamBaseUrl + "/team/{id}", transfer.getTeamId())
                                .retrieve()
                                .body(com.fasterxml.jackson.databind.JsonNode.class);
                        if (response != null && !response.path("name").asText().isBlank()) {
                            teamName = response.path("name").asText();
                        }
                    } catch (Exception ignored) {
                        // Keep the offer visible when the Team service is temporarily unavailable.
                    }
                    return new PlayerTransferResponse(
                            transfer.getId(),
                            teamName,
                            transfer.getTransferDate(),
                            transfer.getTransferFee(),
                            transfer.getCurrency(),
                            transfer.getStatus());
                })
                .toList();
    }

    public Page<Transfert> findForTeam(String teamId, Pageable pageable) {
        if (teamId == null || teamId.isBlank())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "teamId is required");
        return transfertRepository.findByTeamId(teamId, pageable);
    }

    public Transfert decideByPlayer(String transferId, String playerId, boolean accepted) {
        Transfert transfer = transfertRepository
                .findByIdAndPlayerId(transferId, playerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Transfer not found for player"));
        if (transfer.getStatus() != TransfertStatus.OPENED
                && transfer.getStatus() != TransfertStatus.PROPOSED
                && transfer.getStatus() != TransfertStatus.NEGOTIATING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This transfer is not awaiting a player decision");
        }
        if (accepted) {
            Player player = playerRepository.findById(playerId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found"));
            Contract contract = contractRepository.findByTransferId(transferId).orElseGet(() -> {
                if (transfer.getContractId() == null || transfer.getContractId().isBlank()) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT,
                            "The offer must reference an existing contract containing the agreed terms");
                }
                Contract terms = contractRepository.findById(transfer.getContractId())
                        .filter(existing -> playerId.equals(existing.getPlayerId()))
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                "The transfer contract terms do not belong to this player"));
                Contract created = contractRepository.save(Contract.builder()
                        .durationByMonth(terms.getDurationByMonth())
                        .yearStart(terms.getYearStart())
                        .renewable(terms.getRenewable())
                        .contractType(terms.getContractType())
                        .contractStatus(ContractStatus.NEGOCIATING)
                        .teamId(transfer.getTeamId())
                        .playerId(playerId)
                        .price(terms.getPrice())
                        .salary(terms.getSalary())
                        .transferId(transferId)
                        .build());
                return created;
            });
            if (player.getContractIds() == null) player.setContractIds(new ArrayList<>());
            if (!player.getContractIds().contains(contract.getId())) {
                player.getContractIds().add(contract.getId());
                playerRepository.save(player);
            }
            transfer.setContractId(contract.getId());
            transfer.setStatus(TransfertStatus.ACCEPTED);
        } else {
            transfer.setStatus(TransfertStatus.REFUSED);
        }
        return transfertRepository.save(transfer);
    }

    public Transfert decideByTeam(
            String transferId, String teamId, com.kerfaiyassine.player.enums.TeamTransferDecision action) {
        Transfert transfer = transfertRepository
                .findByIdAndTeamId(transferId, teamId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Transfer not found for team"));
        if (transfer.getStatus() != TransfertStatus.ACCEPTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only accepted transfers can be paid or closed");
        }
        if (action == com.kerfaiyassine.player.enums.TeamTransferDecision.PAY) {
            Player player = playerRepository
                    .findById(transfer.getPlayerId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found"));
            player.setTeamId(teamId);
            playerRepository.save(player);
            contractRepository.findByTransferId(transferId).ifPresent(contract -> {
                contract.setContractStatus(ContractStatus.REMAINING);
                contractRepository.save(contract);
            });
            var cachedPlayer = cacheManager.getCache("players");
            if (cachedPlayer != null) cachedPlayer.evict(player.getId());
            var cachedPages = cacheManager.getCache("players_pages");
            if (cachedPages != null) cachedPages.clear();
            var cachedNationality = cacheManager.getCache("players_nationality");
            if (cachedNationality != null) cachedNationality.clear();
            transfer.setStatus(TransfertStatus.COMPLETED);
        } else {
            contractRepository.findByTransferId(transferId).ifPresent(contract -> {
                contract.setContractStatus(ContractStatus.TERMINATED);
                contractRepository.save(contract);
            });
            transfer.setStatus(TransfertStatus.CANCELLED);
        }
        return transfertRepository.save(transfer);
    }

    public void cancel(String playerId, String transferId) {
        Transfert transfer = transfertRepository
                .findByIdAndPlayerId(transferId, playerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Transfer not found for player"));
        if (transfer.getStatus() != TransfertStatus.OPENED
                && transfer.getStatus() != TransfertStatus.PROPOSED
                && transfer.getStatus() != TransfertStatus.NEGOTIATING) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Only pending offers can be cancelled by the player");
        }
        transfer.setStatus(TransfertStatus.CANCELLED);
        transfertRepository.save(transfer);
    }

    public Page<Player> searchPlayers(
            String name,
            String nationality,
            String position,
            Integer minAbility,
            Integer maxAbility,
            String excludeTeamId,
            Pageable pageable) {
        List<Criteria> filters = new ArrayList<>();
        if (name != null && !name.isBlank())
            filters.add(Criteria.where("name").regex(java.util.regex.Pattern.quote(name.trim()), "i"));
        if (excludeTeamId != null && !excludeTeamId.isBlank()) {
            filters.add(new Criteria()
                    .orOperator(
                            Criteria.where("teamId").exists(false),
                            Criteria.where("teamId").is(null),
                            Criteria.where("teamId").ne(excludeTeamId)));
        }
        if (nationality != null && !nationality.isBlank())
            filters.add(Criteria.where("nationality")
                    .regex("^" + java.util.regex.Pattern.quote(nationality.trim()) + "$", "i"));
        if (position != null && !position.isBlank())
            filters.add(Criteria.where("position").is(position.trim().toUpperCase()));
        if (minAbility != null || maxAbility != null) {
            Criteria ability = Criteria.where("ability");
            if (minAbility != null && maxAbility != null)
                ability.gte(minAbility).lte(maxAbility);
            else if (minAbility != null) ability.gte(minAbility);
            else ability.lte(maxAbility);
            filters.add(ability);
        }
        Query query = new Query();
        if (!filters.isEmpty()) query.addCriteria(new Criteria().andOperator(filters.toArray(Criteria[]::new)));
        long total = mongoTemplate.count(query, Player.class);
        query.with(pageable);
        return new PageImpl<>(mongoTemplate.find(query, Player.class), pageable, total);
    }
}
