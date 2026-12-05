package com.kerfaiyassine.match.controllers;

import com.kerfaiyassine.match.dtos.RefereeMatchDetailsResponse;
import com.kerfaiyassine.match.services.RefereeMatchQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@CrossOrigin
@RequestMapping("/matches/referee")
@RequiredArgsConstructor
public class RefereeMatchController {
    private final RefereeMatchQueryService queryService;

    @GetMapping("/{refereeId}/details")
    public List<RefereeMatchDetailsResponse> assignedMatches(@PathVariable String refereeId) {
        return queryService.byReferee(refereeId);
    }
}
