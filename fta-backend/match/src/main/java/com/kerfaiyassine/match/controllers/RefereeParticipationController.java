package com.kerfaiyassine.match.controllers;
import com.kerfaiyassine.match.dtos.RefereeParticipationRequest;
import com.kerfaiyassine.match.entities.Participation;
import com.kerfaiyassine.match.services.RefereeParticipationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/matches/{matchId}/participations") @RequiredArgsConstructor @CrossOrigin
public class RefereeParticipationController {
 private final RefereeParticipationService service;
 @PostMapping @ResponseStatus(HttpStatus.CREATED)
 public Participation save(@PathVariable String matchId,@Valid @RequestBody RefereeParticipationRequest request){return service.save(matchId,request);}
 @PostMapping("/batch") @ResponseStatus(HttpStatus.CREATED)
 public List<Participation> saveBatch(@PathVariable String matchId,@Valid @RequestBody List<@Valid RefereeParticipationRequest> requests){return service.saveAll(matchId,requests);}
}
