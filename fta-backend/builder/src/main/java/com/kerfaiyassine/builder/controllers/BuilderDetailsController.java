package com.kerfaiyassine.builder.controllers;

import com.kerfaiyassine.builder.DTOs.BuilderDetailsResponse;
import com.kerfaiyassine.builder.services.BuilderDetailsQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/builder")
@RequiredArgsConstructor
@CrossOrigin
public class BuilderDetailsController {
    private final BuilderDetailsQueryService detailsService;

    @GetMapping("/{id}/details")
    public BuilderDetailsResponse details(@PathVariable Integer id) {
        return detailsService.details(id);
    }
}
