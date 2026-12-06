package com.kerfaiyassine.manager.controllers;

import com.kerfaiyassine.manager.dtos.ManagerDetailsResponse;
import com.kerfaiyassine.manager.services.ManagerDetailsQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/manager")
@RequiredArgsConstructor
@CrossOrigin
public class ManagerDetailsController {
    private final ManagerDetailsQueryService detailsService;

    @GetMapping("/{id}/details")
    public ManagerDetailsResponse details(@PathVariable String id) {
        return detailsService.getDetails(id);
    }
}
