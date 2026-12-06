package com.kerfaiyassine.builder.controllers;

import com.kerfaiyassine.builder.services.BuilderFacilityService;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/builder/{builderId}/facilities/fields")
@RequiredArgsConstructor
@CrossOrigin
public class BuilderFacilityController {
    private final BuilderFacilityService facilityService;

    @GetMapping
    public ResponseEntity<Set<String>> getBuilderFieldIds(@PathVariable Integer builderId) {
        return ResponseEntity.ok(facilityService.getFieldIds(builderId));
    }

    @PostMapping("/{fieldId}")
    public ResponseEntity<Set<String>> addFieldToBuilder(
            @PathVariable Integer builderId, @PathVariable String fieldId) {
        return ResponseEntity.status(HttpStatus.CREATED).body(facilityService.addField(builderId, fieldId));
    }

    @DeleteMapping("/{fieldId}")
    public ResponseEntity<Set<String>> removeFieldFromBuilder(
            @PathVariable Integer builderId, @PathVariable String fieldId) {
        return ResponseEntity.ok(facilityService.removeField(builderId, fieldId));
    }
}
