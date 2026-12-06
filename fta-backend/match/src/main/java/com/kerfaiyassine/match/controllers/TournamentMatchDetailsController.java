package com.kerfaiyassine.match.controllers;
import com.kerfaiyassine.match.dtos.TournamentMatchDetailsResponse;
import com.kerfaiyassine.match.services.TournamentMatchQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/matches/tournament") @RequiredArgsConstructor @CrossOrigin
public class TournamentMatchDetailsController {
 private final TournamentMatchQueryService service;
 @GetMapping("/{tournamentId}/details") public List<TournamentMatchDetailsResponse> details(@PathVariable String tournamentId){return service.byTournament(tournamentId);}
}
