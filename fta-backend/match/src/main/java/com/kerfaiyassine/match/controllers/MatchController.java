package com.kerfaiyassine.match.controllers;
import com.kerfaiyassine.match.entities.*;
import com.kerfaiyassine.match.services.MatchService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/matches") @RequiredArgsConstructor
public class MatchController {
 private final MatchService service;
 @PostMapping @ResponseStatus(HttpStatus.CREATED) public Match create(@Valid @RequestBody Match m){return service.create(m);}
 @GetMapping public List<Match> all(){return service.all();}
 @GetMapping("/{id}") public Match get(@PathVariable String id){return service.get(id);}
 @GetMapping("/tournament/{id}") public List<Match> tournament(@PathVariable String id){return service.tournament(id);}
 @PutMapping("/{id}") public Match update(@PathVariable String id,@Valid @RequestBody Match m){return service.update(id,m);}
 @PatchMapping("/{id}/status") public Match status(@PathVariable String id,@RequestParam MatchStatus status){return service.status(id,status);}
}