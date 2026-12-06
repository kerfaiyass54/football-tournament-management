package com.kerfaiyassine.referee.controllers;

import com.kerfaiyassine.referee.dtos.RefereeDTO;
import com.kerfaiyassine.referee.services.RefereeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/referee/integrations")
@RequiredArgsConstructor
public class RefereeIntegrationController {
    private final RefereeService service;

    @GetMapping("/{id}")
    public RefereeDTO verifyAssignedReferee(@PathVariable Long id) {
        RefereeDTO referee = service.getReferee(id);
        if (referee.getId() == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Referee not found");
        return referee;
    }
}
