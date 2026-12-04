package com.kerfaiyassine.match.repositories;
import com.kerfaiyassine.match.entities.Participation;import org.springframework.data.mongodb.repository.MongoRepository;import java.util.List;
public interface ParticipationRepository extends MongoRepository<Participation,String>{List<Participation> findByMatchId(String id);List<Participation> findByPlayerIdOrderByMatchIdDesc(String id);}