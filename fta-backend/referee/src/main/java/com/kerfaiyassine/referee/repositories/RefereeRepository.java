package com.kerfaiyassine.referee.repositories;

import com.kerfaiyassine.referee.entities.Referee;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.CrudRepository;

public interface RefereeRepository extends CrudRepository<Referee, Long> {

    public Referee findRefereeByName(String name);

    Page<Referee> findAll(Pageable pageable);
}
