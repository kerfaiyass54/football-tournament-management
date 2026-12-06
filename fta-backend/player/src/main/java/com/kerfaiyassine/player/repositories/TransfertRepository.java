package com.kerfaiyassine.player.repositories;

import com.kerfaiyassine.player.entities.Transfert;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface TransfertRepository extends MongoRepository<Transfert, String> {
    List<Transfert> findByPlayerIdOrderByTransferDateDesc(String playerId);

    Page<Transfert> findByTeamId(String teamId, Pageable pageable);

    Optional<Transfert> findFirstByPlayerIdAndTeamIdOrderByTransferDateDesc(String playerId, String teamId);

    Optional<Transfert> findByIdAndPlayerId(String id, String playerId);

    Optional<Transfert> findByIdAndTeamId(String id, String teamId);
}
