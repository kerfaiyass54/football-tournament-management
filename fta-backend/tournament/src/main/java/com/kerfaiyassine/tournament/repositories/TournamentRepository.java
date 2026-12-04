package com.kerfaiyassine.tournament.repositories;
import com.kerfaiyassine.tournament.entities.Tournament;
import org.springframework.data.mongodb.repository.MongoRepository;
public interface TournamentRepository extends MongoRepository<Tournament,String> {}