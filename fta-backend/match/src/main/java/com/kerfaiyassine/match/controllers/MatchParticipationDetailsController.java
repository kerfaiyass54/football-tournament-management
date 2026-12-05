package com.kerfaiyassine.match.controllers;
import com.kerfaiyassine.match.dtos.MatchParticipationDetailsResponse;
import com.kerfaiyassine.match.services.MatchParticipationQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/participations/match") @RequiredArgsConstructor @CrossOrigin
public class MatchParticipationDetailsController {
 private final MatchParticipationQueryService service;
 @GetMapping("/{matchId}/details")
 public List<MatchParticipationDetailsResponse> details(@PathVariable String matchId){return service.byMatch(matchId);}
}
