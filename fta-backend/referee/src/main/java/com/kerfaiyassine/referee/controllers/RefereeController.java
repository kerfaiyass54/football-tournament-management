package com.kerfaiyassine.referee.controllers;

import com.kerfaiyassine.referee.dtos.RefereeDTO;
import com.kerfaiyassine.referee.services.RefereeService;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/referee")
@CrossOrigin("*")
public class RefereeController {

    // this is for the admin
    private final RefereeService refereeService;

    public RefereeController(RefereeService refereeService) {
        this.refereeService = refereeService;
    }

    @PostMapping("/")
    @Operation(summary = "Create referee")
    public ResponseEntity<RefereeDTO> saveReferee(@RequestBody RefereeDTO refereeDTO) {
        RefereeDTO referee = refereeService.addReferee(refereeDTO);
        return ResponseEntity.status(org.springframework.http.HttpStatus.CREATED)
                .body(referee);
    }

    @GetMapping("")
    @Operation(summary = "See paged referees")
    public ResponseEntity<Page<RefereeDTO>> getAllReferees(@RequestParam int page, @RequestParam int size) {
        Page<RefereeDTO> refereeDTOS = refereeService.getReferees(page, size);
        return ResponseEntity.ok(refereeDTOS);
    }

    @GetMapping("/search")
    @Operation(summary = "Find a referee by exact name")
    public ResponseEntity<RefereeDTO> getRefereeByName(@RequestParam String name) {
        return ResponseEntity.ok(refereeService.getRefereeByName(name));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get referee by id")
    public ResponseEntity<RefereeDTO> getReferee(@PathVariable Long id) {
        return ResponseEntity.ok(refereeService.getReferee(id));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update referee")
    public ResponseEntity<RefereeDTO> updateReferee(
            @PathVariable Long id, @jakarta.validation.Valid @RequestBody RefereeDTO request) {
        return ResponseEntity.ok(refereeService.updateReferee(id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a referee")
    public ResponseEntity<Void> deleteReferee(@PathVariable("id") Long id) {
        refereeService.deleteReferee(id);
        return ResponseEntity.ok().build();
    }
}
